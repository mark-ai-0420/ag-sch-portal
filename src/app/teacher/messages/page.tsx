'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { Clock, Send, ShieldCheck, ChevronRight, User, HeartHandshake, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function TeacherMessagesPage() {
  const { conversations, messages, sendMessage, currentProfile } = usePortal();

  // Isolate conversations to only the current teacher's threads (RA 10173 privacy)
  const myConversations = conversations.filter(
    c => currentProfile.role === 'admin' || c.teacherId === currentProfile.id
  );

  const [activeConvId, setActiveConvId] = useState<string>(myConversations[0]?.id || '');
  const [inputText, setInputText] = useState('');

  const activeConv = myConversations.find(c => c.id === activeConvId) || myConversations[0];
  const threadMessages = messages.filter(m => m.conversationId === activeConv?.id);

  // Determine if current time falls within Teacher Quiet Hours (5:00 PM - 7:30 AM)
  const now = new Date();
  const currentHour = now.getHours();
  const isQuietHours = currentHour >= 17 || currentHour < 7 || (currentHour === 7 && now.getMinutes() < 30);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv) return;
    sendMessage(activeConv.id, inputText.trim());
    setInputText('');
    toast.success(`Mensahe naipadala kay ${activeConv.parentName}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Quiet Hours Notice */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Ugnayang Magulang at Guro (Parent-Teacher Communications)
            </h1>
            <span className="rounded-full bg-[#EBF3FA] text-[#2E5B88] border border-[#2E5B88]/20 px-2.5 py-0.5 text-xs font-bold">
              Grade 4 - Narra
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Opisyal na direktang komunikasyon sa pagitan ni <strong>{currentProfile.fullName}</strong> at ng mga magulang ng Daine Elementary School.
          </p>
        </div>

        {/* Teacher Quiet Hours Policy Badge */}
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2 text-xs text-amber-900 font-semibold shadow-xs">
          <Clock className="h-4 w-4 text-amber-700 shrink-0" />
          <span>Teacher Quiet Hours: 5:00 PM – 7:30 AM (Walang Panggambala)</span>
        </div>
      </div>

      {/* 2 Column Layout: Conversations List (1/3) + Chat Workspace (2/3) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        
        {/* Left Col: Threads List */}
        <div className="cubby-card p-3 space-y-2 bg-white border-[#E5E0D8] shadow-xs">
          <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Mga Aktibong Mensahe ng Magulang
          </div>
          
          <div className="space-y-1">
            {myConversations.map((conv) => {
              const isSelected = conv.id === activeConv?.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full text-left p-3 rounded-xl transition flex items-start gap-3 ${
                    isSelected 
                      ? 'bg-[#FAF6EE] border border-amber-300 shadow-xs' 
                      : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="h-9 w-9 rounded-full bg-[#2E5B88] text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {conv.parentName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 truncate">{conv.parentName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{conv.lastMessageAt}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#2E5B88] truncate mt-0.5">
                      Mag-aaral: {conv.studentName}
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{conv.lastMessage}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Col: Active Chat Window */}
        <div className="md:col-span-2 cubby-card overflow-hidden bg-white border-[#E5E0D8] flex flex-col h-[540px] shadow-xs">
          
          {/* Top Chat Bar */}
          <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {activeConv?.parentName.charAt(0) || 'P'}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">{activeConv?.parentName}</div>
                <div className="text-[11px] text-slate-500">
                  Magulang ni <strong>{activeConv?.studentName}</strong> • Grade 4 - Narra (Room 104)
                </div>
              </div>
            </div>

            {activeConv?.studentId && (
              <Link
                href={`/admin/students/${activeConv.studentId}`}
                className="text-xs font-semibold text-[#2E5B88] hover:underline"
              >
                Tingnan ang Profile ng Mag-aaral →
              </Link>
            )}
          </div>

          {/* Message History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFFDF8]">
            {threadMessages.map((msg) => {
              const isMe = msg.senderRole === 'teacher';
              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className="text-[10px] font-bold text-slate-500 mb-0.5 px-1">
                    {msg.senderName} ({isMe ? 'Guro' : 'Magulang'})
                  </div>
                  <div className={`max-w-[80%] rounded-2xl p-3 text-xs sm:text-sm leading-relaxed ${
                    isMe 
                      ? 'bg-[#2E5B88] text-white rounded-br-xs shadow-xs' 
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs shadow-xs'
                  }`}>
                    {msg.content}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 px-1 flex items-center gap-1.5">
                    <span>{msg.createdAt}</span>
                    {msg.sentDuringQuietHours && (
                      <span className="text-amber-700 font-semibold">• Ipinadala sa Teacher Quiet Hours</span>
                    )}
                    {isMe && <CheckCheck className="h-3 w-3 text-blue-400" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Teacher Quiet Hours Dock Banner */}
          {isQuietHours && (
            <div className="bg-amber-50/90 border-t border-amber-200 px-4 py-2 flex items-center justify-between text-[11px] text-amber-900">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                <span>Kasalukuyang umiiral ang Teacher Quiet Hours (5:00 PM – 7:30 AM). Ang notification ay matatanggap kinabukasan ng 7:30 AM alinsunod sa DepEd teacher wellness protocols.</span>
              </div>
            </div>
          )}

          {/* Message Input Footer */}
          <div className="p-3 bg-[#FAF6EE] border-t border-[#E5E0D8]">
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Mensahe para kay ${activeConv?.parentName}...`}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs focus:border-[#2E5B88] focus:ring-1 focus:ring-[#2E5B88] outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-[#2E5B88] hover:bg-[#244b70] text-white px-4 py-2.5 text-xs font-semibold transition shadow-xs"
              >
                <span>Ipadala</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
