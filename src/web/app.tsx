import { Route, Switch, useLocation } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { useEffect, useState } from "react";

import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import Sources from "./pages/sources";
import Ads from "./pages/ads";
import Featured from "./pages/featured";
import Users from "./pages/users";
import Logs from "./pages/logs";
import Settings from "./pages/settings";
import Sidebar from "./components/sidebar";

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const [, navigate] = useLocation();
  const token = localStorage.getItem("admin_token");

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token]);

  if (!token) return null;

  return (
    <div className="flex h-screen bg-gray-950 text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/">
          <ProtectedLayout><Dashboard /></ProtectedLayout>
        </Route>
        <Route path="/sources">
          <ProtectedLayout><Sources /></ProtectedLayout>
        </Route>
        <Route path="/ads">
          <ProtectedLayout><Ads /></ProtectedLayout>
        </Route>
        <Route path="/featured">
          <ProtectedLayout><Featured /></ProtectedLayout>
        </Route>
        <Route path="/users">
          <ProtectedLayout><Users /></ProtectedLayout>
        </Route>
        <Route path="/logs">
          <ProtectedLayout><Logs /></ProtectedLayout>
        </Route>
        <Route path="/settings">
          <ProtectedLayout><Settings /></ProtectedLayout>
        </Route>
      </Switch>
      {import.meta.env.DEV && <AgentFeedback />}
      <RunableBadge />
    </Provider>
  );
}

export default App;
