import LoginView from "../../../views/acceso/LoginView";

export default function PaginaLogin() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <p className="text-sm text-gray-500">Inicio / Iniciar sesión</p>
      <h1 className="mt-10 text-5xl font-light">Iniciar sesión</h1>
      <LoginView />
    </main>
  );
}