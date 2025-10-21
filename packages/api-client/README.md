# @tsinder/api-client

Generated React Query hooks for the Tsinder API.

## Setup

To generate the API client from the OpenAPI spec:

1. **Export OpenAPI spec from the Hono API:**

   Add an endpoint in `apps/api` to export the OpenAPI JSON:

   ```typescript
   // In apps/api/src/app.ts or similar
   app.doc("/openapi.json", {
     openapi: "3.0.0",
     info: {
       version: "1.0.0",
       title: "Tsinder API",
     },
   });
   ```

2. **Run the API and export the spec:**

   ```bash
   cd apps/api
   pnpm dev
   # In another terminal:
   curl http://localhost:9999/openapi.json > openapi.json
   ```

3. **Generate the client:**

   ```bash
   cd packages/api-client
   pnpm codegen
   ```

## Usage

```typescript
import { useGetTasks } from "@tsinder/api-client";

function TaskList() {
  const { data, isLoading } = useGetTasks();

  if (isLoading) return <div>Loading...</div>;

  return (
    <ul>
      {data?.map(task => (
        <li key={task.id}>{task.name}</li>
      ))}
    </ul>
  );
}
```
