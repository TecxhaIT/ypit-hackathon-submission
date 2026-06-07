# Setup

1. Copy the example environment files:

```bash
cp api/.env.example api/.env
cp frontend/.env.example frontend/.env
```

2. Install dependencies for both parts:

```bash
npm run install
```

3. Start the backend and frontend in separate terminals:

```bash
npm run dev:api
npm run dev:frontend
```

4. Open the frontend at `http://localhost:5173` and use the chat UI.
