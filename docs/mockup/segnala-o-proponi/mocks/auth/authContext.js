// Invented operator: the frame needs a signed-in user, the mockup has no backend.
const user = { name: "Operatore Esempio", role: "admin", portali: [] };
export const useAuth = () => ({ user, loading: false, logout: () => {} });
