# Convenções do Projeto

Padrões extraídos do código existente para garantir consistência entre colaboradores.

Stack: React 19 + TanStack Router + TanStack Query + Zustand + Zod + react-hook-form + ky + Tailwind CSS 4 + shadcn/ui

---

## Estrutura de Pastas

```
src/
├── components/
│   └── ui/                 # primitivos shadcn/Radix — kebab-case, sem pasta própria
├── docs/                   # documentação interna do projeto
├── features/
│   ├── shared/             # utilitários cross-feature (hooks, schemas, store, types)
│   └── <feature>/
│       ├── api/            # query-keys.ts, requests.ts, types.ts
│       ├── hooks/          # um hook por pasta (NomeHook/NomeHook.ts + index.ts)
│       ├── pages/          # um page por pasta (NomePage/NomePage.tsx + index.ts)
│       ├── schemas/        # validação Zod
│       ├── components/     # componentes exclusivos da feature
│       └── index.ts        # barrel — única interface pública da feature
├── lib/                    # http.ts, query-client.ts, ai.ts, utils.ts
├── routes/                 # TanStack Router file-based routing (kebab-case)
├── services/               # hooks/requests globais (cross-feature)
└── styles/                 # index.css + variáveis CSS
```

---

## Path Aliases

Sempre usar aliases — nunca caminhos relativos entre módulos distintos.

| Alias | Resolve para |
|-------|-------------|
| `@/*` | `src/*` |
| `@components/*` | `src/components/*` |
| `@features/*` | `src/features/*` |
| `@lib/*` | `src/lib/*` |
| `@routes/*` | `src/routes/*` |
| `@services/*` | `src/services/*` |
| `@hooks/*` | `src/hooks/*` |
| `@styles/*` | `src/styles/*` |
| `@assets/*` | `src/assets/*` |

---

## Funções e Arrow Functions

**Sempre `const` + arrow function.** Nunca `function` declarations.

```typescript
// ❌
function formatDate(date: Date) { ... }
export default function MyComponent() { ... }

// ✅
const formatDate = (date: Date) => { ... }
const MyComponent = () => { ... }
export default MyComponent
```

Aplica a: componentes, hooks, utilitários, callbacks, handlers.

---

## Parâmetros de Funções

**Preferir object params quando 2+ argumentos.** Single param pode ser posicional.

```typescript
// ❌ múltiplos params posicionais
const createVehicle = (name: string, type: string, fleetId: number) => { ... }
const useGetVehicles = (page: number, pageSize: number, search: string) => { ... }

// ✅ object destructuring quando 2+ params
const createVehicle = ({ name, type, fleetId }: CreateVehicleParams) => { ... }
const useGetVehicles = ({ page, pageSize, search }: GetVehiclesParams) => { ... }

// ✅ posicional OK com 1 param
const getVehicle = (id: number) => { ... }
const formatDate = (date: Date) => { ... }
```

Aplica a: funções utilitárias, requests de API, hooks customizados.

---

## Páginas

**Nome:** `PascalCase` + sufixo `Page`  
**Local:** `features/<feature>/pages/<NomePage>/`  
**Estrutura:** pasta com mesmo nome + barrel export

```
FleetListPage/
  ├── FleetListPage.tsx
  └── index.ts     →  export { FleetListPage } from './FleetListPage'
```

| Tipo | Padrão | Exemplo |
|------|--------|---------|
| Listagem | `<Entidade>ListPage` | `FleetListPage` |
| Formulário criação | `<Entidade>FormPage` | `FleetFormPage` |
| Formulário edição | `<Entidade>EditPage` | `FleetEditPage` |
| Detalhe | `<Entidade>DetailPage` | `FleetDetailPage` |

---

## Hooks

**Padrão:** `use<Ação><Entidade>` — prefixo `use` obrigatório, ação em inglês  
**Local:** `features/<feature>/hooks/<NomeHook>/`  
**Estrutura:** pasta + barrel export (igual a pages)

| Operação | Padrão | Exemplo |
|----------|--------|---------|
| Buscar lista | `useGet<Entidades>` | `useGetVehicles` |
| Buscar por id | `useGet<Entidade>` | `useGetVehicle` |
| Criar | `useCreate<Entidade>` | `useCreateVehicle` |
| Atualizar | `useUpdate<Entidade>` | `useUpdateVehicle` |
| Deletar | `useDelete<Entidade>` | `useDeleteVehicle` |

Regras:
- Query hooks retornam `useQuery({...})` — sem estado local extra
- Mutation hooks retornam `useMutation({...})` + `onSuccess` invalida queries relevantes
- Query keys sempre via factory em `query-keys.ts`
- Formulários: sempre usar `useZodForm` de `@features/shared` — nunca `useForm` sem resolver

```typescript
// features/fleet/api/query-keys.ts
export const vehicleKeys = {
  all: () => ["vehicles"] as const,
  lists: () => [...vehicleKeys.all(), "list"] as const,
  list: (params: GetVehiclesParams) => [...vehicleKeys.lists(), params] as const,
  detail: (id: number) => [...vehicleKeys.all(), "detail", id] as const,
}
```

---

## Estado

| Tipo | Ferramenta | Local |
|------|-----------|-------|
| Servidor (cache) | TanStack Query via hooks | `features/<feature>/hooks/` |
| Global (client) | Zustand `useAppStore` | `features/shared/store/` |
| Local simples | `useState` | inline no componente |
| Local persistido | `useLocalStorage` de `@features/shared` | inline ou hook dedicado |

---

## HTTP Client

Instância `http` exportada de `@lib/http` (ky). **Nunca importar ky diretamente.**

```typescript
// ✅
import { http } from "@lib/http"
const data = await http.get("vehicles").json<Vehicle[]>()

// ❌
import ky from "ky"
```

Configuração padrão: prefixo via `VITE_API_URL`, timeout 30s, retry automático em GET.

---

## Funções / Utilitários

| Onde | Arquivo | Padrão de nome |
|------|---------|---------------|
| Requests por feature | `features/<feature>/api/requests.ts` | `getVehicles`, `createVehicle` |
| Requests globais | `services/index.ts` | idem |
| Utilitários gerais | `lib/utils.ts` | `cn`, `formatDate` |

API requests seguem: `get<Entidades>()` / `get<Entidade>(id)` / `create<Entidade>(data)` / `update<Entidade>({ id, data })` / `delete<Entidade>(id)`

Sem funções inline longas em componentes — extrair para `requests.ts` ou `lib/`.

---

## Forms / Schemas

**Validação:** Zod  
**Form state:** react-hook-form via `useZodForm`  
**Local:** `features/<feature>/schemas/<entidade>-schema.ts`

```typescript
// features/fleet/schemas/vehicle-schema.ts
export const vehicleCreateSchema = z.object({ ... })
export const vehicleUpdateSchema = vehicleCreateSchema.partial()
export const vehicleSchema = vehicleCreateSchema.extend({ id: z.number() })

// tipos sempre inferidos do Zod — nunca interface separada para dados de form
export type Vehicle = z.infer<typeof vehicleSchema>
export type VehicleFormData = z.infer<typeof vehicleCreateSchema>
```

```typescript
// uso em componente
const form = useZodForm(vehicleCreateSchema, { name: "" })
```

---

## Componentes

**Nome:** `PascalCase`, pasta com mesmo nome + barrel export  
**Exceção:** componentes `ui/` usam kebab-case sem pasta (shadcn pattern — não mover)

```
// Compartilhado
components/DataTable/
  ├── DataTable.tsx
  └── index.ts

// Exclusivo de feature
features/fleet/components/VehicleStatusBadge/
  ├── VehicleStatusBadge.tsx
  └── index.ts
```

- Props: tipo nomeado `<NomeComponente>Props` no mesmo arquivo
- Composição: `asChild` via Radix Slot
- className: sempre via `cn()` de `@lib/utils`

---

## Barrel Exports

Features expõem apenas via `index.ts`. Nunca importar internos diretamente.

```typescript
// ❌
import { VehicleCard } from "@features/fleet/components/VehicleCard"

// ✅
import { VehicleCard } from "@features/fleet"
```

---

## Variáveis de Ambiente

Sempre via `import.meta.env.VITE_*`.

| Variável | Uso |
|----------|-----|
| `VITE_API_URL` | Base URL da API |
| `VITE_OPENAI_API_KEY` | Chave OpenAI (Vercel AI SDK) |

---

## Nomenclatura Geral

| Contexto | Padrão | Exemplo |
|----------|--------|---------|
| Componentes / Pages | PascalCase | `FleetListPage`, `DataTable` |
| Hooks | camelCase + `use` prefix | `useGetVehicles`, `useZodForm` |
| Funções / arrow fns | camelCase, verbo+substantivo | `createVehicle`, `formatDate` |
| Variáveis | camelCase | `pageCount`, `isLoading` |
| Constantes | UPPER_SNAKE_CASE | `PAGE_SIZE`, `API_URL` |
| Arquivos de schema | kebab-case + `-schema.ts` | `vehicle-schema.ts` |
| Arquivos de query-keys | `query-keys.ts` | — |
| Arquivos de rotas | kebab-case | `adicionar.tsx`, `index.tsx` |
| Types / Interfaces | PascalCase | `VehicleFormData`, `GetVehiclesParams` |
| Enums | PascalCase | `VehicleStatus` |
| Imports via alias | sempre alias, nunca `../..` | `@features/fleet` |
