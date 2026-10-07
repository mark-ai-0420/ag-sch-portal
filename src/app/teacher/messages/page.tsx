'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { Clock, Send, ShieldCheck, ChevronRight, User, HeartHandshake, CheckCheck, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { schoolConfig } from '@/config/school';

export default function TeacherMessagesPage() {
  const params = useParams();
  const threadIdParam = params?.threadId as string | undefined;
  const { conversations, messages, sendMessage, currentProfile } = usePortal();

  // Isolate conversations to only the current teacher's threads (RA 10173 privacy)
  const myConversations = conversations.filter(
    c => currentProfile.role === 'admin' || c.teacherId === currentProfile.id
  );

  const [inputText, setInputText] = useState('');

  const activeConv = myConversations.find(c => c.id === threadIdParam) || myConversations[0];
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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#E2E1DC]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2240]">
              Ugnayang Magulang at Guro (Parent-Teacher Communications)
            </h1>
            <span className="rounded-md bg-[#F8F7F4] text-[#0B2240] border border-[#E2E1DC] px-2.5 py-0.5 text-xs font-semibold">
              Grade 4 - Narra
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Opisyal na direktang komunikasyon sa pagitan ni <strong>{currentProfile.fullName}</strong> at ng mga magulang ng {schoolConfig.schoolName}.
          </p>
        </div>

        {/* Teacher Quiet Hours Policy Note */}
        <div className="flex items-center gap-2 rounded-md bg-[#F8F7F4] border border-[#E2E1DC] px-3.5 py-2 text-xs text-slate-700 font-medium">
          <Clock className="h-4 w-4 text-[#0B2240] shrink-0" />
          <span>Teacher Quiet Hours: 5:00 PM - 7:30 AM (Walang Panggambala)</span>
        </div>
      </div>

      {/* 2 Column Layout: Conversations List (1/3) + Chat Workspace (2/3) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        
        {/* Left Col: Threads List */}
        <div className="border border-[#E2E1DC] rounded-md bg-white overflow-hidden">
          <div className="px-3.5 py-2.5 bg-[#F8F7F4] border-b border-[#E2E1DC] text-xs font-semibold uppercase tracking-wider text-[#0B2240]">
            Mga Aktibong Mensahe ng Magulang
          </div>
          
          <div className="divide-y divide-[#E2E1DC]">
            {myConversations.map((conv) => {
              const isSelected = conv.id === activeConv?.id;
              return (
                <Link
                  key={conv.id}
                  href={`/teacher/messages/${conv.id}`}
                  scroll={false}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`w-full text-left p-3.5 transition flex items-start gap-3 ${
                    isSelected 
                      ? 'bg-[#F8F7F4] border-l-2 border-[#0B2240]' 
                      : 'hover:bg-[#FBFBFA]'
                  }`}
                >
                  <div className="h-9 w-9 rounded-md bg-[#0B2240] text-white flex items-center justify-center font-semibold text-xs shrink-0">
                    {conv.parentName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-slate-900 truncate">{conv.parentName}</span>
                      <span className="text-[10px] text-slate-500 tabular-nums shrink-0">{conv.lastMessageAt}</span>
                    </div>
                    <div className="text-xs font-medium text-[#1B365D] truncate mt-0.5">
                      Mag-aaral: {conv.studentName}
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">{conv.lastMessage}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Col: Active Chat Window */}
        <div className="md:col-span-2 border border-[#E2E1DC] rounded-md bg-white flex flex-col h-[560px] overflow-hidden">
          
          {/* Top Chat Bar */}
          <div className="p-4 bg-[#F8F7F4] border-b border-[#E2E1DC] flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-md bg-[#0B2240] text-white flex items-center justify-center font-semibold text-xs shrink-0">
                {activeConv?.parentName.charAt(0) || 'P'}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#0B2240] truncate">{activeConv?.parentName}</div>
                <div className="text-xs text-slate-600 truncate">
                  Magulang ni <strong>{activeConv?.studentName}</strong> &middot; Grade 4 - Narra (Silid 104)
                </div>
              </div>
            </div>

            {activeConv?.studentId && (
              <Link
                href={`/admin/students/${activeConv.studentId}`}
                className="text-xs font-semibold text-[#1B365D] underline underline-offset-4 hover:text-[#0B2240] shrink-0"
              >
                Tingnan ang Profile ng Mag-aaral &rarr;
              </Link>
            )}
          </div>

          {/* Message History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FBFBFA]">
            {threadMessages.map((msg) => {
              const isMe = msg.senderRole === 'teacher';
              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className="text-[11px] font-medium text-slate-600 mb-1 px-1">
                    {msg.senderName} ({isMe ? 'Guro' : 'Magulang'})
                  </div>
                  <div className={`max-w-[80%] rounded-md p-3 text-xs sm:text-sm leading-relaxed ${
                    isMe 
                      ? 'bg-[#0B2240] text-white' 
                      : 'bg-white text-slate-900 border border-[#E2E1DC]'
                  }`}>
                    {msg.content}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1 px-1 flex items-center gap-1.5 tabular-nums">
                    <span>{msg.createdAt}</span>
                    {msg.sentDuringQuietHours && (
                      <span className="text-slate-600 font-medium">&middot; Ipinadala sa Teacher Quiet Hours</span>
                    )}
                    {isMe && <CheckCheck className="h-3 w-3 text-slate-300" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Teacher Quiet Hours Dock Banner */}
          {isQuietHours && (
            <div className="bg-[#F8F7F4] border-t border-[#E2E1DC] px-4 py-2.5 flex items-center justify-between text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[#0B2240] shrink-0" />
                <span className="leading-relaxed">Kasalukuyang umiiral ang Teacher Quiet Hours (5:00 PM - 7:30 AM). Ang notification ay matatanggap kinabukasan ng 7:30 AM alinsunod sa DepEd teacher wellness protocols.</span>
              </div>
            </div>
          )}

          {/* Message Input Footer */}
          <div className="p-3.5 bg-white border-t border-[#E2E1DC]">
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Mensahe para kay ${activeConv?.parentName}...`}
                className="flex-1 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2 text-xs font-semibold transition shrink-0"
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
