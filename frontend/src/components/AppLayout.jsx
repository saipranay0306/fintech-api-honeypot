import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function AppLayout({ children, currentView, onViewChange, role, onRoleChange }) {
  return (
    <div className="flex h-screen w-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar 
        currentView={currentView} 
        onViewChange={onViewChange} 
        role={role} 
        onRoleChange={onRoleChange} 
      />
      
      {/* Content Container */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Status Header */}
        <Header role={role} />
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
