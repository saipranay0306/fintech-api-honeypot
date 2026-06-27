import React, { createContext, useContext, useState } from 'react';

const RbacContext = createContext();

export function RbacProvider({ children }) {
  const [role, setRole] = useState('admin'); // Default to admin for easier initial evaluation

  const toggleRole = () => {
    setRole((prev) => (prev === 'admin' ? 'analyst' : 'admin'));
  };

  return (
    <RbacContext.Provider value={{ role, toggleRole, setRole }}>
      {children}
    </RbacContext.Provider>
  );
}

export function useRbac() {
  return useContext(RbacContext);
}
