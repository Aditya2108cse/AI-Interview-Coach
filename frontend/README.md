# InterviewCoach frontend

React and Vite power the responsive website, PWA and Capacitor Android app.
This folder contains the routes, reusable UI, API integration and device-media
services.

See the [project README](../README.md) for the complete setup and
[local development guide](../docs/local-setup.md) for voice, testing and Android.

```bash
npm ci
npm run dev
```

The backend should be listening on port 8000. Browser development proxies
`/api` to FastAPI. For CPU-only frontend installations, set
`ONNXRUNTIME_NODE_INSTALL_CUDA=skip` before installing dependencies.

Other commands: `npm run build`, `npm run lint`, `npm run android:sync`.
Keep all provider keys and server secrets outside frontend environment files.
