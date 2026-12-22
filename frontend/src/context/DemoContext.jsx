import { createContext, useContext, useState } from "react";

const DEMO_KEY = "matchly_demo_mode";
const DEMO_MESSAGE =
  "This is a read-only demo — register for your own account to try this.";

const DemoContext = createContext(null);

export function DemoProvider({ children }) {
  const [isDemoMode, setIsDemoMode] = useState(
    () => sessionStorage.getItem(DEMO_KEY) === "true"
  );
  const [demoToast, setDemoToast] = useState(null);

  function enterDemoMode() {
    sessionStorage.setItem(DEMO_KEY, "true");
    setIsDemoMode(true);
  }

  function exitDemoMode() {
    sessionStorage.removeItem(DEMO_KEY);
    setIsDemoMode(false);
    setDemoToast(null);
  }

  function showDemoToast() {
    setDemoToast(DEMO_MESSAGE);
    setTimeout(() => {
      setDemoToast((curr) => (curr === DEMO_MESSAGE ? null : curr));
    }, 3500);
  }

  return (
    <DemoContext.Provider
      value={{
        isDemoMode,
        enterDemoMode,
        exitDemoMode,
        demoToast,
        showDemoToast,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) {
    throw new Error("useDemo must be used within a DemoProvider");
  }
  return ctx;
}
