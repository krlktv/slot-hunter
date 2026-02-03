# Slot Hunter

Customer form (name, surname, email, phone, passport). Saved entries are stored in the browser (localStorage) and shown in the sidebar; the form is prefilled with the latest saved entry on load.

## Run

```bash
npm i
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command                 | Description                              |
| ----------------------- | ---------------------------------------- |
| `npm run dev`           | Development server                       |
| `npm run build`         | Production build                         |
| `npm run start`         | Run production build                     |
| `npm run lint`          | ESLint                                   |
| `npm run format`        | Format code (Prettier)                   |
| `npm run format:check`  | Check formatting                         |
| `npm run format:prompt` | List unformatted files and prompt to fix |

Pre-commit hook runs `prettier --check .`; commit is blocked if formatting fails.

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS, react-hook-form, Zod.
