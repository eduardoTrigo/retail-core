import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "@/app";

const clients: QueryClient[] = [];

function renderApp(path = "/") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  clients.push(client);
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function healthResponse() {
  return Response.json({ status: "ok", service: "retail-core-backend" });
}

function mockFetch() {
  const fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("VITE_API_BASE_URL", "/api/v1");
  return fetchMock;
}

afterEach(() => {
  for (const client of clients.splice(0)) client.clear();
});

describe("application foundation", () => {
  it("renders the home page, accessible navigation and development status", async () => {
    const fetchMock = mockFetch().mockResolvedValue(healthResponse());
    renderApp();
    expect(
      screen.getByRole("heading", { name: "Bienvenido a RetailCore" }),
    ).toBeInTheDocument();
    const nav = screen.getByRole("navigation", {
      name: "Navegación principal",
    });
    expect(within(nav).getByRole("link", { name: "Inicio" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByText("Punto de venta")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(
      screen.getByRole("heading", { name: "Estado del proyecto" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Tema" })).toBeInTheDocument();
    expect(await screen.findByText("Backend conectado")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/health",
      expect.objectContaining({
        signal: expect.any(AbortSignal),
        cache: "no-store",
      }),
    );
  });

  it("supports an accessible mobile navigation disclosure", async () => {
    mockFetch().mockResolvedValue(healthResponse());
    const user = userEvent.setup();
    renderApp();
    const toggle = screen.getByRole("button", { name: "Abrir navegación" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "main-navigation");
    await user.click(toggle);
    expect(
      screen.getByRole("button", { name: "Cerrar navegación" }),
    ).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "Cerrar navegación" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    await user.click(
      within(
        screen.getByRole("navigation", { name: "Navegación principal" }),
      ).getByRole("link", { name: "Inicio" }),
    );
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("main")).toHaveFocus();
    await screen.findByText("Backend conectado");
  });

  it("renders a catch-all route and can navigate home", async () => {
    const fetchMock = mockFetch().mockResolvedValue(healthResponse());
    const user = userEvent.setup();
    renderApp("/ruta-desconocida");
    expect(
      screen.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    await user.click(screen.getByRole("link", { name: "Volver a Inicio" }));
    expect(
      screen.getByRole("heading", { name: "Bienvenido a RetailCore" }),
    ).toBeInTheDocument();
    await screen.findByText("Backend conectado");
  });
});

describe("backend health", () => {
  it("renders the loading status and passes a cancellation signal", () => {
    const fetchMock = mockFetch().mockImplementation(
      () => new Promise<Response>(() => {}),
    );
    const { unmount } = renderApp();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Verificando conexión",
    );
    expect(
      screen.getByRole("button", { name: "Actualizando conexión" }),
    ).toBeDisabled();
    const signal = fetchMock.mock.calls[0]?.[1]?.signal;
    expect(signal).toBeInstanceOf(AbortSignal);
    unmount();
    expect(signal?.aborted).toBe(true);
  });

  it.each([
    {
      name: "network failure",
      respond: () => Promise.reject(new Error("private-network-details")),
    },
    {
      name: "HTTP error",
      respond: () =>
        Promise.resolve(
          new Response("private-server-details", { status: 503 }),
        ),
    },
    {
      name: "invalid JSON",
      respond: () => Promise.resolve(new Response("not JSON private-details")),
    },
    {
      name: "invalid contract",
      respond: () =>
        Promise.resolve(
          Response.json({ status: "ok", service: "other-service" }),
        ),
    },
  ])("shows the unavailable state for $name", async ({ respond }) => {
    mockFetch().mockImplementation(respond);
    renderApp();
    expect(
      await screen.findByText("Backend no disponible"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reintentar conexión" }),
    ).toBeEnabled();
    expect(
      screen.getByRole("heading", { name: "Bienvenido a RetailCore" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/private-|other-service/),
    ).not.toBeInTheDocument();
  });

  it("reflects the latest failed refetch and recovers with manual retry", async () => {
    const fetchMock = mockFetch()
      .mockResolvedValueOnce(healthResponse())
      .mockRejectedValueOnce(new Error("offline"));
    let resolveRetry: (response: Response) => void = () => {};
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveRetry = resolve;
        }),
    );
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Backend conectado");
    await user.click(
      screen.getByRole("button", { name: "Actualizar conexión" }),
    );
    await screen.findByText("Backend no disponible");
    expect(screen.queryByText("Backend conectado")).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Reintentar conexión" }),
    );
    expect(await screen.findByText("Verificando conexión")).toBeInTheDocument();
    resolveRetry(healthResponse());
    expect(await screen.findByText("Backend conectado")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});

describe("theme preference", () => {
  it("switches light and dark themes and restores a persisted preference", async () => {
    mockFetch().mockImplementation(async () => healthResponse());
    const user = userEvent.setup();
    const first = renderApp();
    const selector = screen.getByRole("combobox", { name: "Tema" });
    await user.selectOptions(selector, "dark");
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("retailcore-theme")).toBe("dark");
    await user.selectOptions(selector, "light");
    expect(document.documentElement).not.toHaveClass("dark");
    expect(localStorage.getItem("retailcore-theme")).toBe("light");
    await user.selectOptions(selector, "dark");
    first.unmount();
    renderApp();
    expect(screen.getByRole("combobox", { name: "Tema" })).toHaveValue("dark");
    expect(document.documentElement).toHaveClass("dark");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Tema" }),
      "system",
    );
    expect(localStorage.getItem("retailcore-theme")).toBeNull();
    expect(document.documentElement).not.toHaveClass("dark");
    await screen.findByText("Backend conectado");
  });

  it("uses the system preference when storage is invalid", async () => {
    mockFetch().mockResolvedValue(healthResponse());
    localStorage.setItem("retailcore-theme", "invalid");
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    renderApp();
    expect(screen.getByRole("combobox", { name: "Tema" })).toHaveValue(
      "system",
    );
    expect(document.documentElement).toHaveClass("dark");
    await screen.findByText("Backend conectado");
  });

  it("can change theme when localStorage is unavailable", async () => {
    mockFetch().mockResolvedValue(healthResponse());
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const user = userEvent.setup();
    renderApp();
    expect(screen.getByRole("combobox", { name: "Tema" })).toHaveValue(
      "system",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Tema" }),
      "dark",
    );
    expect(document.documentElement).toHaveClass("dark");
    await screen.findByText("Backend conectado");
  });
});
