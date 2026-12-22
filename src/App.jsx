import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import Site from "./Site";
import Loader from "./components/Loader";
const Admin = lazy(() => import("./Admin"));
const Login = lazy(() => import("./Admin").then((m) => ({ default: m.Login })));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loader full />}>
      <Routes>
        <Route path="/system-3212/admin-panel/login" element={<Login />} />
        <Route path="/system-3212/admin-panel" element={<Admin />} />
        <Route path="*" element={<Site />} />
      </Routes>
    </Suspense>
    </BrowserRouter>
  );
}
