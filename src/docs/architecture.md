# Arquitetura

Visão geral das decisões arquiteturais definidas para este boilerplate.

---

## Camadas

```
┌─────────────────────────────────┐
│           routes/               │  Roteamento (TanStack Router, file-based)
├─────────────────────────────────┤
│      features/<feature>/        │  Domínios: pages + components + schemas + hooks locais
├─────────────────────────────────┤
│          services/              │  API: requests HTTP + query/mutation hooks
├─────────────────────────────────┤
│            lib/                 │  Singletons: http, queryClient, ai, utils
└─────────────────────────────────┘
```

**Fluxo de dependência:** routes → features → services → lib  
Camadas superiores importam inferiores. Nunca o contrário.

---

## Roteamento

- **TanStack Router** com file-based routing em `src/routes/`
- Cada arquivo exporta `Route = createFileRoute(...)`
- `routeTree.gen.ts` é gerado automaticamente — nunca editar manualmente
- `__root.tsx` é o layout raiz (providers, outlets globais)
- Nomes de arquivo: kebab-case (`/minha-pagina.tsx`)

```
routes/
├── __root.tsx       # layout raiz com <Outlet />
└── index.tsx        # rota "/"
```

---

## Features

Organização por domínio. Cada feature é autossuficiente e expõe apenas via `index.ts`.

```
features/
├── shared/          # utilitários cross-feature (não é um domínio de negócio)
│   ├── hooks/       # useZodForm, useLocalStorage
│   ├── schemas/     # schemas compartilhados (ex: paginationSchema)
│   ├── store/       # Zustand (useAppStore)
│   ├── types/       # ApiResponse<T>, PaginatedData<T>
│   └── index.ts
└── <feature>/
    ├── pages/       # componentes de página (barrel export)
    ├── components/  # componentes exclusivos da feature
    ├── schemas/     # validação Zod da feature
    └── index.ts     # única interface pública
```

Regras:
- Imports entre features sempre via barrel: `@features/fleet` ✅, `@features/fleet/components/Card` ❌
- `features/shared` não contém lógica de negócio — só utilitários reutilizáveis

---

## Services

Camada de acesso à API. Separa requests HTTP dos hooks React.

```
services/
├── index.ts              # re-exporta tudo
├── <entidade>.ts         # requests + hooks de uma entidade
└── query-keys.ts         # factories de query keys
```

Estrutura de um arquivo de serviço:

```typescript
// services/vehicles.ts

// 1. Query keys
export const vehicleKeys = {
  all: () => ["vehicles"] as const,
  list: (params: GetVehiclesParams) => [...vehicleKeys.all(), "list", params] as const,
  detail: (id: number) => [...vehicleKeys.all(), "detail", id] as const,
}

// 2. Requests HTTP (funções puras, sem React)
export const getVehicles = async (params: GetVehiclesParams) =>
  http.get("vehicles", { searchParams: params }).json<ApiResponse<PaginatedData<Vehicle>>>()

export const createVehicle = async (data: VehicleFormData) =>
  http.post("vehicles", { json: data }).json<ApiResponse<Vehicle>>()

// 3. Hooks React Query
export const useGetVehicles = (params: GetVehiclesParams) =>
  useQuery({ queryKey: vehicleKeys.list(params), queryFn: () => getVehicles(params) })

export const useCreateVehicle = () =>
  useMutation({
    mutationFn: createVehicle,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: vehicleKeys.all() }),
  })
```

---

## Estado

| Tipo | Ferramenta | Onde vive |
|------|-----------|-----------|
| Servidor / cache | TanStack Query | `services/` |
| Global client-side | Zustand (`useAppStore`) | `features/shared/store/` |
| Local de componente | `useState` | inline |
| Local persistido | `useLocalStorage` | `features/shared/hooks/` |

Zustand: um único store global (`useAppStore`). Adicionar slices ao mesmo store — não criar múltiplos stores.

---

## Lib (Singletons)

| Arquivo | Exporta | Uso |
|---------|---------|-----|
| `lib/http.ts` | `http` (ky) | cliente HTTP — único ponto de configuração |
| `lib/query-client.ts` | `queryClient` | instância TanStack Query (`staleTime: 60s`, `retry: 1`) |
| `lib/ai.ts` | `openai` | cliente OpenAI via Vercel AI SDK |
| `lib/utils.ts` | `cn` | merge de classes Tailwind (clsx + twMerge) |

Nunca instanciar ky, QueryClient ou OpenAI fora de `lib/`.

---

## Providers (main.tsx)

Ordem de wrapping definida em `main.tsx`:

```tsx
<StrictMode>
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
  </QueryClientProvider>
</StrictMode>
```

Adicionar novos providers aqui, na ordem correta (mais globais primeiro).

---

## Tipos Compartilhados

Definidos em `features/shared/types/index.ts`:

```typescript
interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

interface PaginatedData<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
```

Usar `ApiResponse<PaginatedData<T>>` para endpoints paginados.  
Types de domínio ficam em `services/<entidade>.ts` ou `features/<feature>/schemas/`.

---

## Variáveis de Ambiente

| Variável | Obrigatória | Uso |
|----------|-------------|-----|
| `VITE_API_URL` | Não (default: `/api`) | Base URL do `http` client |
| `VITE_OPENAI_API_KEY` | Sim (se usar AI) | Cliente OpenAI |

Sempre via `import.meta.env.VITE_*`. Não acessar `process.env` no frontend.
