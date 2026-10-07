'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { MessageSquare, Clock, Send, ShieldCheck, Lock, User, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { schoolConfig } from '@/config/school';

export default function ParentMessagesPage() {
  const params = useParams();
  const threadIdParam = params?.threadId as string | undefined;
  const { conversations, messages, sendMessage, currentProfile } = usePortal();
  const [inputText, setInputText] = useState('');

  // Isolate conversations to only those belonging to this parent (RA 10173 messaging privacy)
  const myConversations = conversations.filter(
    c => currentProfile.role === 'admin' || c.parentId === currentProfile.id
  );

  // If a specific thread was requested via URL, look for it in authorized conversations
  const targetConv = threadIdParam
    ? myConversations.find(c => c.id === threadIdParam)
    : myConversations[0] || null;

  // Check if user requested an unauthorized thread ID
  const isUnauthorizedThread = Boolean(
    threadIdParam &&
    !targetConv &&
    conversations.some(c => c.id === threadIdParam)
  );

  const activeConv = targetConv;
  const threadMessages = activeConv
    ? messages.filter(m => m.conversationId === activeConv.id)
    : [];

  // Determine quiet hours (5:00 PM - 7:30 AM)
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

  if (isUnauthorizedThread) {
    return (
      <div className="max-w-lg mx-auto mt-12 p-8 bg-white border border-[#E2E1DC] rounded-xl shadow-xs space-y-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F8F7F4] border border-[#E2E1DC] mx-auto">
          <Lock className="h-6 w-6 text-[#8A1C2B]" />
        </div>
        <h2 className="text-base sm:text-lg font-serif font-bold text-[#0B2240]">
          Walang Pahintulot (403 Forbidden)
        </h2>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          Ang pakikipag-ugnayan at mensahe sa pagitan ng guro at ng ibang pamilya ay kumpidensiyal alinsunod sa{' '}
          <strong>Republic Act No. 10173 (Data Privacy Act of 2012)</strong>. Hindi pinahihintulutan ang pagsilip sa mensaheng hindi nakatala sa inyong account.
        </p>
        <div className="pt-2">
          <Link
            href="/parent/messages"
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2.5 text-xs font-semibold transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Bumalik sa Aking Mensahe</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!activeConv) {
    return (
      <div className="space-y-6">
        <div className="pb-3 border-b border-[#E2E1DC]">
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#0B2240] tracking-tight">
            Mensahe ng Guro
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Opisyal na komunikasyon sa pagitan ng magulang at ng guro ng {schoolConfig.schoolName}.
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E1DC] bg-white p-8 text-center space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F8F7F4] border border-[#E2E1DC] mx-auto text-slate-500">
            <MessageSquare className="h-6 w-6 text-[#0B2240]" />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-700">
            Wala pang aktibong mensahe. Makipag-ugnayan sa pamunuan ng paaralan.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-3 border-b border-[#E2E1DC]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#0B2240] tracking-tight">
              Mensahe ng Guro
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#F8F7F4] border border-[#E2E1DC] text-slate-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              <span>Parent Channel</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Direktang linya kay <strong className="text-slate-900">{activeConv.teacherName}</strong> ukol kay{' '}
            <strong className="text-slate-900">{activeConv.studentName}</strong>.
          </p>
        </div>

        {/* Quiet Hours Administrative Banner */}
        {isQuietHours && (
          <div className="inline-flex items-center gap-2 bg-[#F8F7F4] border border-[#E2E1DC] text-slate-700 text-xs px-3.5 py-2 rounded-md shrink-0">
            <Clock className="h-3.5 w-3.5 text-[#0B2240] shrink-0" />
            <span>Oras ng Pahinga ng Guro: Ang mga sagot ay matatanggap bukas ng 7:30 AM.</span>
          </div>
        )}
      </div>

      {/* Messaging Layout: Thread List + Active Conversation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Thread Sidebar (only shown or stacked if multiple threads) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
            Mga Usapan ({myConversations.length})
          </div>
          <div className="divide-y divide-[#E2E1DC] border border-[#E2E1DC] rounded-md bg-white overflow-hidden shadow-xs">
            {myConversations.map((c) => {
              const isSelected = c.id === activeConv.id;
              return (
                <Link
                  key={c.id}
                  href={`/parent/messages/${c.id}`}
                  className={`block p-3.5 transition text-left ${
                    isSelected
                      ? 'bg-[#F8F7F4] border-l-2 border-[#0B2240]'
                      : 'hover:bg-[#FBFBFA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {c.teacherName}
                    </p>
                    <span className="text-[10px] text-slate-500 tabular-nums shrink-0">
                      {c.lastMessageAt || 'Aktibo'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Mag-aaral: <span className="font-medium text-slate-800">{c.studentName}</span>
                  </p>
                  {c.lastMessage && (
                    <p className="text-xs text-slate-500 truncate mt-1">
                      {c.lastMessage}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Active Conversation Terminal */}
        <div className="lg:col-span-8 rounded-xl border border-[#E2E1DC] bg-white overflow-hidden shadow-xs flex flex-col h-[520px]">
          {/* Conversation Desk Header */}
          <div className="p-3.5 sm:p-4 bg-[#F8F7F4] border-b border-[#E2E1DC] flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-md bg-[#0B2240] text-white flex items-center justify-center font-bold text-xs shrink-0">
                {activeConv.teacherName.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {activeConv.teacherName}
                </div>
                <div className="text-[11px] text-slate-600 truncate">
                  Gurong Tagapayo &middot; {activeConv.studentName}
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white border border-[#E2E1DC] text-slate-700 shrink-0">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0B2240]" />
              <span className="hidden sm:inline">RA 10173 Protektado</span>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FBFBFA]">
            {threadMessages.map((msg) => {
              const isMe = msg.senderRole === 'parent';
              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className="text-[10px] font-medium text-slate-500 mb-1 px-1">
                    {msg.senderName} ({msg.senderRole === 'parent' ? 'Magulang' : 'Guro'})
                  </div>
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-lg p-3 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                      isMe
                        ? 'bg-[#0B2240] text-white'
                        : 'bg-white text-slate-900 border border-[#E2E1DC]'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1 px-1 tabular-nums">
                    {msg.createdAt}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input Desk */}
          <div className="p-3 bg-[#F8F7F4] border-t border-[#E2E1DC]">
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Mensahe kay ${activeConv.teacherName}...`}
                className="flex-1 rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2.5 text-xs font-semibold transition shadow-xs flex items-center gap-1.5 shrink-0"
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

