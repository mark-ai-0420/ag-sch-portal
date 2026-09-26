'use client';

import React, { useState } from 'react';
import { usePortal } from '@/lib/store/portal-context';
import { MessageSquare, Clock, Send, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function ParentMessagesPage() {
  const { conversations, messages, sendMessage, currentProfile } = usePortal();
  const [inputText, setInputText] = useState('');

  // Isolate conversations to only those belonging to this parent (RA 10173 messaging privacy)
  const myConversations = conversations.filter(
    c => currentProfile.role === 'admin' || c.parentId === currentProfile.id
  );

  const activeConv = myConversations[0] || null;
  const threadMessages = activeConv
    ? messages.filter(m => m.conversationId === activeConv.id)
    : [];

  // Determine quiet hours (5:00 PM – 7:30 AM)
  const now = new Date();
  const h = now.getHours();
  const isQuietHours = h >= 17 || h < 7 || (h === 7 && now.getMinutes() < 30);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv) return;
    sendMessage(activeConv.id, inputText.trim());
    setInputText('');
    toast.success(`Mensahe naipadala kay ${activeConv.teacherName}`);
  };

  if (!activeConv) {
    return (
      <div className="space-y-6">
        <div className="pb-2 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Mensahe ng Guro
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Direktang komunikasyon sa pagitan ng magulang at ng guro ng Daine Elementary School.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E0D8] bg-white p-8 text-center">
          <MessageSquare className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">
            Wala pang aktibong mensahe. Makipag-ugnayan sa guro sa pamamagitan ng opisina ng punong-guro.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Mensahe ng Guro
            </h1>
            <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-bold">
              Parent Channel
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Direktang mensahe kay <strong>{activeConv.teacherName}</strong> ukol kay{' '}
            <strong>{activeConv.studentName}</strong>.
          </p>
        </div>

        {isQuietHours && (
          <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs text-amber-900 font-medium">
            <Clock className="h-4 w-4 text-amber-600" />
            <span>Teacher Quiet Hours: Mensahe ay matatanggap bukas ng 7:30 AM</span>
          </div>
        )}
      </div>

      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8] flex flex-col h-[500px]">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-[#2E5B88] text-white flex items-center justify-center font-bold text-xs">
              {activeConv.teacherName.charAt(0)}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">{activeConv.teacherName}</div>
              <div className="text-[11px] text-slate-500">
                Adviser • {activeConv.studentName}
              </div>
            </div>
          </div>
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFFDF8]">
          {threadMessages.map((msg) => {
            const isMe = msg.senderRole === 'parent';
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="text-[10px] font-bold text-slate-400 mb-0.5 px-1">
                  {msg.senderName} ({msg.senderRole})
                </div>
                <div className={`max-w-[80%] rounded-2xl p-3 text-xs sm:text-sm leading-relaxed ${
                  isMe 
                    ? 'bg-emerald-700 text-white rounded-br-xs shadow-xs' 
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs shadow-xs'
                }`}>
                  {msg.content}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 px-1">
                  {msg.createdAt}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-[#FAF6EE] border-t border-[#E5E0D8]">
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Mensahe kay ${activeConv.teacherName}...`}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs focus:border-[#2E5B88] focus:ring-1 focus:ring-[#2E5B88] outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 text-xs font-semibold transition shadow-xs flex items-center gap-1.5"
            >
              <span>Ipadala</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
