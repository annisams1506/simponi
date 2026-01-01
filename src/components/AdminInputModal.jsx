import React, { useState } from "react";
import AdminInputForm from "./AdminInputForm";

export default function AdminInputModal({ open, onClose, onSubmit, creating = false, error = null }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-6 z-10">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[#0A2A43]">Tambah Permohonan Magang</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>

        {/* Form Input Admin */}
        <AdminInputForm
          creating={creating}
          error={error}
          onSubmit={(data) => {
            console.log('[ADMIN-MODAL] onSubmit called with', data);
            const p = onSubmit(data);
            if (p && typeof p.then === 'function') {
              p.then(() => onClose()).catch(err => {
                // error is surfaced via createError state and toast; keep modal open
                console.log('Create failed:', err?.message || err);
              });
            } else {
              onClose();
            }
          }}
        />
      </div>
    </div>
  );
}
