import React, { useState, useEffect, useRef } from 'react';
import { Settings, User, Users, Send, ArrowLeft, Pin, Trash2, LogOut, Check, CheckCheck, X, Image, Eye, EyeOff } from 'lucide-react';

const MessageCountdown = ({ message, deleteAfter, onDelete, isSecret, isRevealed, onReveal }) => {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    if (!isRevealed) {
      setTimeLeft(null);
      return;
    }

    const revealTime = message.revealTime || message.timestamp;
    const elapsed = Date.now() - revealTime;
    const remaining = Math.max(0, deleteAfter - Math.floor(elapsed / 1000));
    setTimeLeft(remaining);

    const interval = setInterval(() => {
      const newElapsed = Date.now() - revealTime;
      const newRemaining = Math.max(0, deleteAfter - Math.floor(newElapsed / 1000));
      setTimeLeft(newRemaining);

      if (newRemaining <= 0) {
        clearInterval(interval);
        onDelete();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [message, deleteAfter, isRevealed, onDelete]);

  if (isSecret && !isRevealed) {
    return (
      <div 
        className="mt-1 text-xs opacity-70 cursor-pointer hover:opacity-100"
        onClick={onReveal}
      >
        Long press to reveal
      </div>
    );
  }

  if (timeLeft === null) return null;

  return (
    <div className="flex items-center gap-2 mt-1 text-xs opacity-70">
      <span>{timeLeft}s</span>
      <button 
        onClick={onDelete}
        className="p-1 rounded hover:opacity-80"
        style={{ backgroundColor: 'rgba(255,0,0,0.2)' }}
      >
        <X size={12} />
      </button>
    </div>
  );
};

const MessagingApp = () => {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([
    { id: 1, username: 'alice', email: 'alice@example.com', password: 'pass', displayName: 'Alice Wonder', bio: 'Love chatting!', pfp: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice' },
    { id: 2, username: 'bob', email: 'bob@example.com', password: 'pass', displayName: 'Bob Builder', bio: 'Can we fix it?', pfp: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob' },
    { id: 3, username: 'charlie', email: 'charlie@example.com', password: 'pass', displayName: 'Charlie Brown', bio: 'Good grief!', pfp: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie' },
    { id: 4, username: 'diana', email: 'diana@example.com', password: 'pass', displayName: 'Diana Prince', bio: 'Truth and justice', pfp: 'https://api.dicebear.com/7.x/avataaars/svg?seed=diana' }
  ]);
  const [servers, setServers] = useState([
    { id: 1, name: 'chatroom1', leader: 1, admins: [], mods: [], members: [1, 2, 3, 4], maxMembers: 100, description: 'General discussion', nsfw: false },
    { id: 2, name: 'McDonalds', leader: 2, admins: [1], mods: [], members: [1, 2], maxMembers: 100, description: 'Fast food fans', nsfw: false },
    { id: 3, name: 'gaming', leader: 3, admins: [], mods: [1], members: [1, 3, 4], maxMembers: 100, description: 'Gaming community', nsfw: false },
    { id: 4, name: 'tech.talk', leader: 1, admins: [2], mods: [], members: [1, 2, 3], maxMembers: 100, description: 'Technology discussions', nsfw: false }
  ]);
  const [chats, setChats] = useState([
    { id: 'server-1', type: 'server', serverId: 1, name: '#chatroom1', lastMessage: 'Anyone want to grab lunch?', timestamp: Date.now() - 300000 },
    { id: 'server-2', type: 'server', serverId: 2, name: '#McDonalds', lastMessage: 'The new burger is amazing!', timestamp: Date.now() - 600000 },
    { id: 'dm-2', type: 'dm', participants: [1, 2], name: 'Bob Builder', lastMessage: 'See you tomorrow!', timestamp: Date.now() - 900000 },
    { id: 'server-3', type: 'server', serverId: 3, name: '#gaming', lastMessage: 'Who wants to play tonight?', timestamp: Date.now() - 1200000 },
    { id: 'dm-3', type: 'dm', participants: [1, 3], name: 'Charlie Brown', lastMessage: 'Thanks for the help!', timestamp: Date.now() - 1800000 },
    { id: 'server-4', type: 'server', serverId: 4, name: '#tech.talk', lastMessage: 'Check out this new framework', timestamp: Date.now() - 2400000 }
  ]);
  const [secretChats, setSecretChats] = useState({});
  const [messages, setMessages] = useState({
    'server-1': [
      { id: 1, text: 'Hey everyone!', senderId: 2, timestamp: Date.now() - 500000, status: 'read' },
      { id: 2, text: 'Hi Bob! How are you?', senderId: 1, timestamp: Date.now() - 400000, status: 'read' },
      { id: 3, text: 'Anyone want to grab lunch?', senderId: 2, timestamp: Date.now() - 300000, status: 'read' }
    ],
    'server-2': [
      { id: 1, text: 'Has anyone tried the new menu?', senderId: 1, timestamp: Date.now() - 700000, status: 'read' },
      { id: 2, text: 'Yes! The new burger is amazing!', senderId: 2, timestamp: Date.now() - 600000, status: 'read' }
    ],
    'dm-2': [
      { id: 1, text: 'Hey, can you help me with something?', senderId: 2, timestamp: Date.now() - 1000000, status: 'read' },
      { id: 2, text: 'Sure! What do you need?', senderId: 1, timestamp: Date.now() - 950000, status: 'read' },
      { id: 3, text: 'See you tomorrow!', senderId: 2, timestamp: Date.now() - 900000, status: 'read' }
    ],
    'server-3': [
      { id: 1, text: 'Check out #tech.talk for cool stuff', senderId: 3, timestamp: Date.now() - 1300000, status: 'read' },
      { id: 2, text: 'Who wants to play tonight?', senderId: 3, timestamp: Date.now() - 1200000, status: 'read' }
    ],
    'dm-3': [
      { id: 1, text: 'I need some advice', senderId: 3, timestamp: Date.now() - 2000000, status: 'read' },
      { id: 2, text: 'Thanks for the help!', senderId: 3, timestamp: Date.now() - 1800000, status: 'read' }
    ],
    'server-4': [
      { id: 1, text: 'Welcome to #tech.talk!', senderId: 1, timestamp: Date.now() - 2500000, status: 'read' },
      { id: 2, text: 'Check out this new framework', senderId: 2, timestamp: Date.now() - 2400000, status: 'read' }
    ]
  });
  const [selectedChat, setSelectedChat] = useState(null);
  const [messageInput, setMessageInput] = useState('');
  const [pinnedChats, setPinnedChats] = useState([]);
  const [settings, setSettings] = useState({
    theme: 'dark',
    customColors: {
      bg: '#1a1a1a',
      text: '#ffffff',
      incomingBubble: '#2d2d2d',
      outgoingBubble: '#0084ff'
    },
    showReceipts: true,
    blurIncomingImages: false
  });
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [signupForm, setSignupForm] = useState({ email: '', username: '', password: '' });
  const [showContextMenu, setShowContextMenu] = useState(null);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showSecretChatSettings, setShowSecretChatSettings] = useState(false);
  const [revealedSecretMessages, setRevealedSecretMessages] = useState([]);
  const [unblurredImages, setUnblurredImages] = useState([]);
  const [showCreateServerPrompt, setShowCreateServerPrompt] = useState(false);
  const [nsfwToggle, setNsfwToggle] = useState(false);
  const [showMessageMenu, setShowMessageMenu] = useState(null);
  const [mutedUsers, setMutedUsers] = useState({});
  const [bannedUsers, setBannedUsers] = useState({});
  const [pinnedMessages, setPinnedMessages] = useState({});
  const [showPinnedMessages, setShowPinnedMessages] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (currentPage === 'chat' && selectedChat) {
      scrollToBottom();
    }
  }, [messages, currentPage, selectedChat]);

  const themes = {
    dark: { bg: '#1a1a1a', text: '#ffffff', incomingBubble: '#2d2d2d', outgoingBubble: '#0084ff' },
    light: { bg: '#f5f5f5', text: '#000000', incomingBubble: '#e0e0e0', outgoingBubble: '#0084ff' },
    midnight: { bg: '#0f0f23', text: '#e0e0ff', incomingBubble: '#1a1a3e', outgoingBubble: '#4a4aff' },
    forest: { bg: '#1a2f1a', text: '#e0ffe0', incomingBubble: '#2d4a2d', outgoingBubble: '#4a8f4a' }
  };

  const colors = settings.theme === 'custom' ? settings.customColors : themes[settings.theme];

  const handleLogin = () => {
    const foundUser = users.find(u => 
      (u.username === loginForm.identifier || u.email === loginForm.identifier) && 
      u.password === loginForm.password
    );
    if (foundUser) {
      setUser(foundUser);
      setCurrentPage('home');
      setLoginForm({ identifier: '', password: '' });
    } else {
      alert('Invalid credentials - try alice/pass or bob/pass');
    }
  };

  const handleSignup = () => {
    if (users.some(u => u.username === signupForm.username || u.email === signupForm.email)) {
      alert('Username or email already exists');
      return;
    }
    const newUser = {
      id: users.length + 1,
      ...signupForm,
      displayName: signupForm.username,
      bio: '',
      pfp: `https://api.dicebear.com/7.x/avataaars/svg?seed=${signupForm.username}`
    };
    setUsers([...users, newUser]);
    setUser(newUser);
    setCurrentPage('home');
    setSignupForm({ email: '', username: '', password: '' });
  };

  const parseHashtags = (text) => {
    if (!text) return [{ type: 'text', content: '' }];
    const hashtagRegex = /#([a-zA-Z0-9._-]+)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = hashtagRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
      }
      parts.push({ type: 'hashtag', content: match[0], name: match[1] });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push({ type: 'text', content: text.slice(lastIndex) });
    }

    return parts.length > 0 ? parts : [{ type: 'text', content: text }];
  };

  const handleHashtagClick = (serverName) => {
    const existingServer = servers.find(s => s.name === serverName);
    if (existingServer) {
      setCurrentPage('serverProfile');
      setSelectedChat({ type: 'server', serverId: existingServer.id });
    } else {
      setCurrentPage('createServer');
      setSelectedChat({ type: 'newServer', name: serverName });
    }
  };

  const createServer = (name, nsfw = false) => {
    const newServer = {
      id: servers.length + 1,
      name,
      leader: user.id,
      admins: [],
      mods: [],
      members: [user.id],
      maxMembers: 100,
      description: 'New server',
      nsfw
    };
    setServers([...servers, newServer]);
    const newChat = {
      id: `server-${newServer.id}`,
      type: 'server',
      serverId: newServer.id,
      name: `#${name}`,
      lastMessage: 'Server created',
      timestamp: Date.now(),
      nsfw
    };
    setChats([...chats, newChat]);
    setMessages({ ...messages, [newChat.id]: [] });
    setCurrentPage('chat');
    setSelectedChat(newChat);
    setShowCreateServerPrompt(false);
  };

  const startSecretChat = (chatId) => {
    const chat = chats.find(c => c.id === chatId);
    if (!chat || chat.type !== 'dm') return;

    const secretChatId = `secret-${chatId}`;
    const existingSecretChat = chats.find(c => c.id === secretChatId);
    
    if (existingSecretChat) {
      setSelectedChat(existingSecretChat);
      setCurrentPage('chat');
    } else {
      const newSecretChat = {
        id: secretChatId,
        type: 'secret',
        participants: chat.participants,
        name: `🔒 ${chat.name}`,
        lastMessage: 'Secret chat started',
        timestamp: Date.now()
      };
      setChats([...chats, newSecretChat]);
      setMessages({ ...messages, [secretChatId]: [] });
      setSecretChats({ ...secretChats, [secretChatId]: { deleteAfter: 60 } });
      setSelectedChat(newSecretChat);
      setCurrentPage('chat');
    }
    setShowContextMenu(null);
  };

  const canModerate = (server, userId) => {
    if (!server) return false;
    return server.leader === userId || server.admins.includes(userId) || server.mods.includes(userId);
  };

  const isAdmin = (server, userId) => {
    if (!server) return false;
    return server.leader === userId || server.admins.includes(userId);
  };

  const isLeader = (server, userId) => {
    if (!server) return false;
    return server.leader === userId;
  };

  const isUserMuted = (serverId, userId) => {
    const muteKey = `${serverId}-${userId}`;
    const muteUntil = mutedUsers[muteKey];
    return muteUntil && Date.now() < muteUntil;
  };

  const deleteMessage = (chatId, messageId) => {
    setMessages(prev => ({
      ...prev,
      [chatId]: (prev[chatId] || []).filter(m => m.id !== messageId)
    }));
  };

  const deleteMessageWithReason = (chatId, messageId, reason) => {
    const msg = messages[chatId]?.find(m => m.id === messageId);
    if (msg && reason) {
      const systemMsg = {
        id: Date.now(),
        text: `Message deleted by moderator. Reason: ${reason}`,
        senderId: 0,
        timestamp: Date.now(),
        status: 'read',
        isSystem: true
      };
      setMessages(prev => ({
        ...prev,
        [chatId]: prev[chatId].map(m => m.id === messageId ? systemMsg : m)
      }));
    } else {
      deleteMessage(chatId, messageId);
    }
    setShowMessageMenu(null);
    setDeleteReason('');
  };

  const muteUser = (serverId, userId, duration) => {
    const muteKey = `${serverId}-${userId}`;
    const muteUntil = Date.now() + duration;
    setMutedUsers(prev => ({ ...prev, [muteKey]: muteUntil }));
    setTimeout(() => {
      setMutedUsers(prev => {
        const newMuted = { ...prev };
        delete newMuted[muteKey];
        return newMuted;
      });
    }, duration);
  };

  const kickUser = (serverId, userId) => {
    const server = servers.find(s => s.id === serverId);
    if (server) {
      setServers(prev => prev.map(s => 
        s.id === serverId ? { ...s, members: s.members.filter(m => m !== userId) } : s
      ));
      alert('User has been kicked from the server');
    }
  };

  const banUser = (serverId, userId) => {
    const banKey = `${serverId}-${userId}`;
    setBannedUsers(prev => ({ ...prev, [banKey]: true }));
    kickUser(serverId, userId);
  };

  const removeModerator = (serverId, userId) => {
    setServers(prev => prev.map(s => 
      s.id === serverId ? { ...s, mods: s.mods.filter(m => m !== userId) } : s
    ));
  };

  const pinMessage = (chatId, messageId) => {
    setPinnedMessages(prev => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), messageId]
    }));
    setShowContextMenu(null);
  };

  const unpinMessage = (chatId, messageId) => {
    setPinnedMessages(prev => ({
      ...prev,
      [chatId]: (prev[chatId] || []).filter(id => id !== messageId)
    }));
  };

  const sendMessage = (imageData = null, blurImage = false) => {
    if ((!messageInput.trim() && !imageData) || !selectedChat) return;
    
    if (selectedChat.type === 'server') {
      const server = servers.find(s => s.id === selectedChat.serverId);
      if (isUserMuted(selectedChat.serverId, user.id)) {
        alert('You are muted and cannot send messages');
        return;
      }
    }
    
    const newMessage = {
      id: Date.now(),
      text: messageInput,
      senderId: user.id,
      timestamp: Date.now(),
      status: 'sent',
      image: imageData,
      blurImage
    };

    const chatId = selectedChat.id;
    setMessages(prev => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), newMessage]
    }));

    setChats(prev => prev.map(c => 
      c.id === chatId ? { ...c, lastMessage: imageData ? '📷 Image' : messageInput, timestamp: Date.now() } : c
    ));

    setMessageInput('');

    setTimeout(() => {
      setMessages(prev => ({
        ...prev,
        [chatId]: prev[chatId].map(m => 
          m.id === newMessage.id ? { ...m, status: 'delivered' } : m
        )
      }));
    }, 500);

    setTimeout(() => {
      setMessages(prev => ({
        ...prev,
        [chatId]: prev[chatId].map(m => 
          m.id === newMessage.id ? { ...m, status: 'read' } : m
        )
      }));
    }, 1000);

    if (selectedChat.type === 'secret' && secretChats[chatId]) {
      const deleteAfter = secretChats[chatId].deleteAfter * 1000;
      setTimeout(() => {
        deleteMessage(chatId, newMessage.id);
      }, deleteAfter);
    }
  };

  const handleImageUpload = (e, blurImage) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        sendMessage(event.target.result, blurImage);
      };
      reader.readAsDataURL(file);
    }
  };

  const revealSecretMessage = (messageId) => {
    if (!revealedSecretMessages.includes(messageId)) {
      setRevealedSecretMessages([...revealedSecretMessages, messageId]);
    }
  };

  const toggleImageBlur = (messageId) => {
    if (unblurredImages.includes(messageId)) {
      setUnblurredImages(unblurredImages.filter(id => id !== messageId));
    } else {
      setUnblurredImages([...unblurredImages, messageId]);
    }
  };

  const togglePin = (chatId) => {
    setPinnedChats(prev => 
      prev.includes(chatId) ? prev.filter(id => id !== chatId) : [...prev, chatId]
    );
    setShowContextMenu(null);
  };

  const deleteChat = (chatId) => {
    setChats(prev => prev.filter(c => c.id !== chatId));
    setPinnedChats(prev => prev.filter(id => id !== chatId));
    setShowContextMenu(null);
  };

  const updateProfile = () => {
    setUser({ ...user, ...profileForm });
    setUsers(prev => prev.map(u => u.id === user.id ? { ...user, ...profileForm } : u));
    setEditingProfile(false);
  };

  const sortedChats = [...chats]
    .filter(chat => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return chat.name.toLowerCase().includes(query);
    })
    .sort((a, b) => {
      const aPin = pinnedChats.includes(a.id);
      const bPin = pinnedChats.includes(b.id);
      if (aPin && !bPin) return -1;
      if (!aPin && bPin) return 1;
      return b.timestamp - a.timestamp;
    });

  const noResultsAndSearching = searchQuery && sortedChats.length === 0;
  const searchedServerExists = searchQuery && servers.some(s => s.name.toLowerCase() === searchQuery.toLowerCase());

  if (currentPage === 'login') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: colors.bg }}>
        <div className="w-full max-w-md p-8 rounded-2xl" style={{ backgroundColor: colors.incomingBubble }}>
          <h1 className="text-3xl font-bold mb-6 text-center" style={{ color: colors.text }}>Welcome Back</h1>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Username or Email"
              className="w-full p-3 rounded-lg outline-none"
              style={{ backgroundColor: colors.bg, color: colors.text }}
              value={loginForm.identifier}
              onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 rounded-lg outline-none"
              style={{ backgroundColor: colors.bg, color: colors.text }}
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
            />
            <button onClick={handleLogin} className="w-full p-3 rounded-lg font-semibold" style={{ backgroundColor: colors.outgoingBubble, color: '#fff' }}>
              Login
            </button>
          </div>
          <p className="mt-4 text-center" style={{ color: colors.text }}>
            Don't have an account?{' '}
            <button type="button" onClick={() => setCurrentPage('signup')} className="font-semibold" style={{ color: colors.outgoingBubble }}>
              Create Account
            </button>
          </p>
        </div>
      </div>
    );
  }

  if (currentPage === 'signup') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: colors.bg }}>
        <div className="w-full max-w-md p-8 rounded-2xl" style={{ backgroundColor: colors.incomingBubble }}>
          <h1 className="text-3xl font-bold mb-6 text-center" style={{ color: colors.text }}>Create Account</h1>
          <div className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              className="w-full p-3 rounded-lg outline-none"
              style={{ backgroundColor: colors.bg, color: colors.text }}
              value={signupForm.email}
              onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
            />
            <input
              type="text"
              placeholder="Username"
              className="w-full p-3 rounded-lg outline-none"
              style={{ backgroundColor: colors.bg, color: colors.text }}
              value={signupForm.username}
              onChange={(e) => setSignupForm({ ...signupForm, username: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 rounded-lg outline-none"
              style={{ backgroundColor: colors.bg, color: colors.text }}
              value={signupForm.password}
              onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleSignup()}
            />
            <button onClick={handleSignup} className="w-full p-3 rounded-lg font-semibold" style={{ backgroundColor: colors.outgoingBubble, color: '#fff' }}>
              Sign Up
            </button>
          </div>
          <p className="mt-4 text-center" style={{ color: colors.text }}>
            Already have an account?{' '}
            <button type="button" onClick={() => setCurrentPage('login')} className="font-semibold" style={{ color: colors.outgoingBubble }}>
              Login
            </button>
          </p>
        </div>
      </div>
    );
  }

  if (currentPage === 'home') {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.bg, color: colors.text }}>
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: colors.incomingBubble }}>
          <h1 className="text-2xl font-bold">Messages</h1>
          <div className="flex gap-3">
            <button onClick={() => setCurrentPage('profile')} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: colors.incomingBubble }}>
              <User size={20} />
            </button>
            <button onClick={() => setCurrentPage('settings')} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: colors.incomingBubble }}>
              <Settings size={20} />
            </button>
          </div>
        </div>

        <div className="p-4 border-b" style={{ borderColor: colors.incomingBubble }}>
          <input
            type="text"
            placeholder="Search chats and servers..."
            className="w-full p-3 rounded-lg outline-none"
            style={{ backgroundColor: colors.incomingBubble, color: colors.text }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          {noResultsAndSearching && !searchedServerExists ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center" style={{ color: colors.text }}>
              <p className="text-lg mb-4">Server "#{searchQuery}" not found</p>
              <button 
                onClick={() => {
                  setShowCreateServerPrompt(true);
                  setSelectedChat({ type: 'newServer', name: searchQuery });
                }}
                className="px-6 py-3 rounded-lg font-semibold"
                style={{ backgroundColor: colors.outgoingBubble, color: '#fff' }}
              >
                Create #{searchQuery}
              </button>
            </div>
          ) : sortedChats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center" style={{ color: colors.text, opacity: 0.5 }}>
              <p className="text-lg">No messages found</p>
              <p className="text-sm mt-2">Try a different search term</p>
            </div>
          ) : (
            sortedChats.map(chat => {
              const server = chat.type === 'server' ? servers.find(s => s.id === chat.serverId) : null;
              return (
                <div key={chat.id} className="relative">
                  <div
                    className="flex items-center gap-3 p-4 border-b cursor-pointer hover:opacity-80"
                    style={{ borderColor: colors.incomingBubble }}
                    onClick={() => {
                      setSelectedChat(chat);
                      setCurrentPage('chat');
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setShowContextMenu(chat.id);
                      setContextMenuPosition({ x: e.clientX, y: e.clientY });
                    }}
                  >
                    <div className="text-3xl">
                      {chat.type === 'secret' ? '🔒' : chat.type === 'server' ? '#' : '👤'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {pinnedChats.includes(chat.id) && <Pin size={14} fill="currentColor" />}
                        <span className="font-semibold truncate">{chat.name}</span>
                        {server?.nsfw && (
                          <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#ff0000', color: '#fff' }}>
                            NSFW
                          </span>
                        )}
                      </div>
                      <p className="text-sm opacity-70 truncate">{chat.lastMessage}</p>
                    </div>
                  </div>
                  {showContextMenu === chat.id && (
                    <div 
                      className="fixed p-2 rounded-lg shadow-lg z-50" 
                      style={{ 
                        backgroundColor: colors.incomingBubble,
                        left: `${contextMenuPosition.x}px`,
                        top: `${contextMenuPosition.y}px`
                      }}
                    >
                      <button onClick={() => togglePin(chat.id)} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded">
                        <Pin size={16} /> {pinnedChats.includes(chat.id) ? 'Unpin' : 'Pin'}
                      </button>
                      {chat.type === 'dm' && (
                        <button onClick={() => startSecretChat(chat.id)} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded">
                          🔒 Start Secret Chat
                        </button>
                      )}
                      <button onClick={() => deleteChat(chat.id)} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded text-red-500">
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (currentPage === 'chat') {
    const chatMessages = messages[selectedChat?.id] || [];
    const isSecretChat = selectedChat?.type === 'secret';
    const secretChatSettings = isSecretChat ? secretChats[selectedChat.id] : null;
    const isServerChat = selectedChat?.type === 'server';
    const server = isServerChat ? servers.find(s => s.id === selectedChat.serverId) : null;
    const userCanModerate = server ? canModerate(server, user.id) : false;
    const userIsAdmin = server ? isAdmin(server, user.id) : false;
    const chatPinnedMessages = pinnedMessages[selectedChat?.id] || [];

    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.bg, color: colors.text, height: '100vh', overflow: 'hidden' }}>
        <div className="flex items-center gap-3 p-4 border-b flex-shrink-0" style={{ borderColor: colors.incomingBubble }}>
          <button onClick={() => setCurrentPage('home')} className="p-2 hover:opacity-80">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold flex-1">{selectedChat?.name}</h1>
          {isServerChat && chatPinnedMessages.length > 0 && (
            <button onClick={() => setShowPinnedMessages(true)} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: colors.incomingBubble }}>
              <Pin size={20} />
            </button>
          )}
          {selectedChat?.type === 'server' && (
            <button onClick={() => setCurrentPage('serverProfile')} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: colors.incomingBubble }}>
              <Users size={20} />
            </button>
          )}
          {isSecretChat && (
            <button onClick={() => setShowSecretChatSettings(true)} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: colors.incomingBubble }}>
              <Settings size={20} />
            </button>
          )}
        </div>

        {isSecretChat && (
          <div className="p-2 text-center text-sm flex-shrink-0" style={{ backgroundColor: colors.incomingBubble, opacity: 0.8 }}>
            🔒 Secret Chat - Messages delete after {secretChatSettings?.deleteAfter || 60}s
          </div>
        )}

        {showPinnedMessages && isServerChat && (
          <div className="absolute inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={() => setShowPinnedMessages(false)}>
            <div className="w-full max-w-2xl max-h-96 overflow-y-auto p-6 rounded-2xl" style={{ backgroundColor: colors.incomingBubble }} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Pinned Messages</h2>
                <button onClick={() => setShowPinnedMessages(false)} className="p-2 rounded-lg hover:opacity-80">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-3">
                {chatPinnedMessages.map(msgId => {
                  const msg = chatMessages.find(m => m.id === msgId);
                  if (!msg) return null;
                  const sender = users.find(u => u.id === msg.senderId);
                  return (
                    <div key={msg.id} className="p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
                      <div className="flex items-center gap-2 mb-2">
                        <img src={sender?.pfp} alt={sender?.displayName} className="w-6 h-6 rounded-full" />
                        <span className="font-semibold text-sm">{sender?.displayName}</span>
                        {userCanModerate && (
                          <button onClick={() => unpinMessage(selectedChat.id, msgId)} className="ml-auto text-xs px-2 py-1 rounded hover:opacity-80" style={{ backgroundColor: colors.outgoingBubble }}>
                            Unpin
                          </button>
                        )}
                      </div>
                      <p className="text-sm">{msg.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {showSecretChatSettings && isSecretChat && (
          <div className="absolute inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={() => setShowSecretChatSettings(false)}>
            <div className="w-full max-w-md p-6 rounded-2xl" style={{ backgroundColor: colors.incomingBubble }} onClick={(e) => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-4">Secret Chat Settings</h2>
              <label className="block mb-4">
                <span className="text-sm opacity-70">Delete messages after (seconds)</span>
                <input
                  type="number"
                  min="5"
                  max="300"
                  className="w-full p-3 rounded-lg outline-none mt-2"
                  style={{ backgroundColor: colors.bg, color: colors.text }}
                  value={secretChatSettings?.deleteAfter || 60}
                  onChange={(e) => setSecretChats({
                    ...secretChats,
                    [selectedChat.id]: { deleteAfter: parseInt(e.target.value) || 60 }
                  })}
                />
              </label>
              <button onClick={() => setShowSecretChatSettings(false)} className="w-full p-3 rounded-lg" style={{ backgroundColor: colors.outgoingBubble, color: '#fff' }}>
                Done
              </button>
            </div>
          </div>
        )}

        {showMessageMenu && (
          <div className="absolute inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={() => setShowMessageMenu(null)}>
            <div className="w-full max-w-md p-6 rounded-2xl" style={{ backgroundColor: colors.incomingBubble }} onClick={(e) => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-4">Moderate Message</h2>
              
              {showMessageMenu.action === 'delete' && (
                <>
                  <textarea
                    placeholder="Reason for deletion (optional)"
                    className="w-full p-3 rounded-lg outline-none mb-4"
                    style={{ backgroundColor: colors.bg, color: colors.text }}
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    rows={3}
                  />
                  <div className="flex gap-3">
                    <button onClick={() => {
                      setShowMessageMenu(null);
                      setDeleteReason('');
                    }} className="flex-1 p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
                      Cancel
                    </button>
                    <button onClick={() => deleteMessageWithReason(showMessageMenu.chatId, showMessageMenu.messageId, deleteReason)} className="flex-1 p-3 rounded-lg bg-red-500 text-white">
                      Delete
                    </button>
                  </div>
                </>
              )}

              {showMessageMenu.action === 'mute' && (
                <>
                  <p className="mb-4 opacity-70">Mute user for:</p>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button onClick={() => {
                      muteUser(showMessageMenu.serverId, showMessageMenu.userId, 60000);
                      setShowMessageMenu(null);
                    }} className="p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
                      1 minute
                    </button>
                    <button onClick={() => {
                      muteUser(showMessageMenu.serverId, showMessageMenu.userId, 300000);
                      setShowMessageMenu(null);
                    }} className="p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
                      5 minutes
                    </button>
                    <button onClick={() => {
                      muteUser(showMessageMenu.serverId, showMessageMenu.userId, 3600000);
                      setShowMessageMenu(null);
                    }} className="p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
                      1 hour
                    </button>
                    <button onClick={() => {
                      muteUser(showMessageMenu.serverId, showMessageMenu.userId, 86400000);
                      setShowMessageMenu(null);
                    }} className="p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
                      1 day
                    </button>
                  </div>
                  <button onClick={() => setShowMessageMenu(null)} className="w-full p-3 rounded-lg" style={{ backgroundColor: colors.outgoingBubble, color: '#fff' }}>
                    Cancel
                  </button>
                </>
              )}

              {showMessageMenu.action === 'kick' && (
                <>
                  <p className="mb-4 opacity-70">Are you sure you want to kick this user?</p>
                  <div className="flex gap-3">
                    <button onClick={() => setShowMessageMenu(null)} className="flex-1 p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
                      Cancel
                    </button>
                    <button onClick={() => {
                      kickUser(showMessageMenu.serverId, showMessageMenu.userId);
                      setShowMessageMenu(null);
                    }} className="flex-1 p-3 rounded-lg bg-red-500 text-white">
                      Kick
                    </button>
                  </div>
                </>
              )}

              {showMessageMenu.action === 'ban' && (
                <>
                  <p className="mb-4 opacity-70">Are you sure you want to ban this user?</p>
                  <div className="flex gap-3">
                    <button onClick={() => setShowMessageMenu(null)} className="flex-1 p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
                      Cancel
                    </button>
                    <button onClick={() => {
                      banUser(showMessageMenu.serverId, showMessageMenu.userId);
                      setShowMessageMenu(null);
                    }} className="flex-1 p-3 rounded-lg bg-red-500 text-white">
                      Ban
                    </button>
                  </div>
                </>
              )}

              {showMessageMenu.action === 'removeMod' && (
                <>
                  <p className="mb-4 opacity-70">Remove moderator permissions?</p>
                  <div className="flex gap-3">
                    <button onClick={() => setShowMessageMenu(null)} className="flex-1 p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
                      Cancel
                    </button>
                    <button onClick={() => {
                      removeModerator(showMessageMenu.serverId, showMessageMenu.userId);
                      setShowMessageMenu(null);
                    }} className="flex-1 p-3 rounded-lg" style={{ backgroundColor: colors.outgoingBubble, color: '#fff' }}>
                      Remove
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ minHeight: 0, scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {chatMessages.map(msg => {
            const isOwn = msg.senderId === user.id;
            const parts = parseHashtags(msg.text || '');
            const isRevealed = isSecretChat ? revealedSecretMessages.includes(msg.id) : true;
            const shouldBlur = msg.image && (msg.blurImage || (settings.blurIncomingImages && !isOwn));
            const isImageUnblurred = unblurredImages.includes(msg.id);
            const isPinned = chatPinnedMessages.includes(msg.id);
            const canModerateThis = userCanModerate && !isOwn && msg.senderId !== 0;
            
            return (
              <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-xs">
                  {msg.isSystem ? (
                    <div className="px-4 py-2 rounded-2xl text-center text-sm italic opacity-70" style={{ backgroundColor: colors.incomingBubble }}>
                      {msg.text}
                    </div>
                  ) : (
                    <>
                      <div 
                        className="px-4 py-2 rounded-2xl cursor-pointer relative" 
                        style={{ 
                          backgroundColor: isOwn ? colors.outgoingBubble : colors.incomingBubble,
                          filter: isSecretChat && !isRevealed ? 'blur(8px)' : 'none'
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          if (isSecretChat && !isRevealed) {
                            const updatedMsg = { ...msg, revealTime: Date.now() };
                            setMessages(prev => ({
                              ...prev,
                              [selectedChat.id]: prev[selectedChat.id].map(m => m.id === msg.id ? updatedMsg : m)
                            }));
                            revealSecretMessage(msg.id);
                          } else if (isServerChat) {
                            setShowContextMenu(msg.id);
                            setContextMenuPosition({ x: e.clientX, y: e.clientY });
                          }
                        }}
                      >
                        {isPinned && (
                          <div className="absolute -top-2 -left-2">
                            <Pin size={16} fill={colors.outgoingBubble} color={colors.outgoingBubble} />
                          </div>
                        )}
                        {msg.image && (
                          <div className="mb-2 relative">
                            <img 
                              src={msg.image} 
                              alt="Shared" 
                              className="max-w-full rounded cursor-pointer"
                              style={{
                                filter: shouldBlur && !isImageUnblurred ? 'blur(20px)' : 'none',
                                maxHeight: '300px'
                              }}
                              onClick={() => shouldBlur && toggleImageBlur(msg.id)}
                            />
                            {shouldBlur && !isImageUnblurred && (
                              <div 
                                className="absolute inset-0 flex items-center justify-center cursor-pointer"
                                onClick={() => toggleImageBlur(msg.id)}
                              >
                                <div className="p-3 rounded-full" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                                  <Eye size={24} color="#fff" />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                        {msg.text && (
                          <p>
                            {parts.map((part, i) => 
                              part.type === 'hashtag' ? (
                                <span key={i} onClick={() => handleHashtagClick(part.name)} className="font-semibold cursor-pointer underline">
                                  {part.content}
                                </span>
                              ) : (
                                <span key={i}>{part.content}</span>
                              )
                            )}
                          </p>
                        )}
                      </div>
                      {showContextMenu === msg.id && isServerChat && (
                        <div 
                          className="fixed p-2 rounded-lg shadow-lg z-50 min-w-48" 
                          style={{ 
                            backgroundColor: colors.incomingBubble,
                            left: `${contextMenuPosition.x}px`,
                            top: `${contextMenuPosition.y}px`
                          }}
                        >
                          {userCanModerate && (
                            <button onClick={() => {
                              pinMessage(selectedChat.id, msg.id);
                              setShowContextMenu(null);
                            }} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded text-left">
                              <Pin size={16} /> Pin Message
                            </button>
                          )}
                          {canModerateThis && (
                            <>
                              <button onClick={() => {
                                setShowContextMenu(null);
                                setShowMessageMenu({ action: 'delete', chatId: selectedChat.id, messageId: msg.id });
                              }} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded text-left text-red-500">
                                <Trash2 size={16} /> Delete Message
                              </button>
                              <button onClick={() => {
                                setShowContextMenu(null);
                                setShowMessageMenu({ action: 'mute', serverId: selectedChat.serverId, userId: msg.senderId });
                              }} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded text-left">
                                🔇 Mute User
                              </button>
                            </>
                          )}
                          {userIsAdmin && canModerateThis && (
                            <>
                              {server.mods.includes(msg.senderId) && (
                                <button onClick={() => {
                                  setShowContextMenu(null);
                                  setShowMessageMenu({ action: 'removeMod', serverId: selectedChat.serverId, userId: msg.senderId });
                                }} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded text-left">
                                  ⚠️ Remove Mod
                                </button>
                              )}
                              <button onClick={() => {
                                setShowContextMenu(null);
                                setShowMessageMenu({ action: 'kick', serverId: selectedChat.serverId, userId: msg.senderId });
                              }} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded text-left text-orange-500">
                                👢 Kick User
                              </button>
                              <button onClick={() => {
                                setShowContextMenu(null);
                                setShowMessageMenu({ action: 'ban', serverId: selectedChat.serverId, userId: msg.senderId });
                              }} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded text-left text-red-500">
                                🚫 Ban User
                              </button>
                            </>
                          )}
                          <button onClick={() => setShowContextMenu(null)} className="flex items-center gap-2 p-2 w-full hover:opacity-80 rounded text-left">
                            <X size={16} /> Close
                          </button>
                        </div>
                      )}
                      {isSecretChat ? (
                        <MessageCountdown 
                          message={msg} 
                          deleteAfter={secretChatSettings?.deleteAfter || 60}
                          onDelete={() => deleteMessage(selectedChat.id, msg.id)}
                          isSecret={true}
                          isRevealed={isRevealed}
                          onReveal={() => {
                            const updatedMsg = { ...msg, revealTime: Date.now() };
                            setMessages(prev => ({
                              ...prev,
                              [selectedChat.id]: prev[selectedChat.id].map(m => m.id === msg.id ? updatedMsg : m)
                            }));
                            revealSecretMessage(msg.id);
                          }}
                        />
                      ) : (
                        !isServerChat && isOwn && settings.showReceipts && (
                          <div className="flex items-center justify-end gap-1 mt-1 text-xs opacity-70">
                            {msg.status === 'sent' && <Check size={12} />}
                            {msg.status === 'delivered' && <CheckCheck size={12} />}
                            {msg.status === 'read' && <CheckCheck size={12} style={{ color: colors.outgoingBubble }} />}
                          </div>
                        )
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t flex-shrink-0" style={{ borderColor: colors.incomingBubble }}>
          {isServerChat && isUserMuted(selectedChat.serverId, user.id) && (
            <div className="mb-2 p-2 text-center text-sm rounded" style={{ backgroundColor: 'rgba(255,0,0,0.2)', color: '#ff6b6b' }}>
              You are muted and cannot send messages
            </div>
          )}
          <div className="flex gap-2 items-end">
            <label className="p-3 rounded-full cursor-pointer hover:opacity-80" style={{ backgroundColor: colors.incomingBubble }}>
              <Image size={20} />
              <input 
                type="file" 
                accept="image/*" 
                className="hidden"
                onChange={(e) => handleImageUpload(e, false)}
                disabled={isServerChat && isUserMuted(selectedChat.serverId, user.id)}
              />
            </label>
            <label className="p-3 rounded-full cursor-pointer hover:opacity-80" style={{ backgroundColor: colors.incomingBubble }} title="Send blurred image">
              <EyeOff size={20} />
              <input 
                type="file" 
                accept="image/*" 
                className="hidden"
                onChange={(e) => handleImageUpload(e, true)}
                disabled={isServerChat && isUserMuted(selectedChat.serverId, user.id)}
              />
            </label>
            <input
              type="text"
              placeholder="Type a message..."
              className="flex-1 p-3 rounded-full outline-none"
              style={{ backgroundColor: colors.incomingBubble, color: colors.text }}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              disabled={isServerChat && isUserMuted(selectedChat.serverId, user.id)}
            />
            <button 
              onClick={() => sendMessage()} 
              className="p-3 rounded-full" 
              style={{ backgroundColor: colors.outgoingBubble }}
              disabled={isServerChat && isUserMuted(selectedChat.serverId, user.id)}
            >
              <Send size={20} color="#fff" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'createServer' || showCreateServerPrompt) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: colors.bg }}>
        <div className="w-full max-w-md p-8 rounded-2xl" style={{ backgroundColor: colors.incomingBubble, color: colors.text }}>
          <h1 className="text-2xl font-bold mb-4">Create Server</h1>
          <p className="mb-6 opacity-70">Create the server #{selectedChat?.name}?</p>
          
          <div className="flex items-center justify-between p-4 rounded-lg mb-6" style={{ backgroundColor: colors.bg }}>
            <span>NSFW Server</span>
            <button
              onClick={() => setNsfwToggle(!nsfwToggle)}
              className="px-4 py-2 rounded-lg"
              style={{ backgroundColor: nsfwToggle ? '#ff0000' : colors.incomingBubble, color: '#fff' }}
            >
              {nsfwToggle ? 'Yes' : 'No'}
            </button>
          </div>

          <div className="flex gap-3">
            <button onClick={() => {
              setCurrentPage('home');
              setShowCreateServerPrompt(false);
              setNsfwToggle(false);
            }} className="flex-1 p-3 rounded-lg" style={{ backgroundColor: colors.bg }}>
              Cancel
            </button>
            <button onClick={() => {
              createServer(selectedChat?.name, nsfwToggle);
              setNsfwToggle(false);
            }} className="flex-1 p-3 rounded-lg" style={{ backgroundColor: colors.outgoingBubble, color: '#fff' }}>
              Create
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'settings') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.bg, color: colors.text }}>
        <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: colors.incomingBubble }}>
          <button onClick={() => setCurrentPage('home')} className="p-2 hover:opacity-80">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold">Settings</h1>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-semibold mb-3">Theme</h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.keys(themes).map(theme => (
                <button
                  key={theme}
                  onClick={() => setSettings({ ...settings, theme })}
                  className="p-4 rounded-lg capitalize"
                  style={{
                    backgroundColor: settings.theme === theme ? colors.outgoingBubble : colors.incomingBubble,
                    color: settings.theme === theme ? '#fff' : colors.text
                  }}
                >
                  {theme}
                </button>
              ))}
              <button
                onClick={() => setSettings({ ...settings, theme: 'custom' })}
                className="p-4 rounded-lg"
                style={{
                  backgroundColor: settings.theme === 'custom' ? colors.outgoingBubble : colors.incomingBubble,
                  color: settings.theme === 'custom' ? '#fff' : colors.text
                }}
              >
                Custom
              </button>
            </div>
          </div>

          {settings.theme === 'custom' && (
            <div className="space-y-3">
              <h3 className="font-semibold">Custom Colors</h3>
              <div className="space-y-2">
                <label className="block">
                  <span className="text-sm opacity-70">Background</span>
                  <input
                    type="color"
                    value={settings.customColors.bg}
                    onChange={(e) => setSettings({
                      ...settings,
                      customColors: { ...settings.customColors, bg: e.target.value }
                    })}
                    className="w-full h-10 rounded-lg mt-1"
                  />
                </label>
                <label className="block">
                  <span className="text-sm opacity-70">Text Color</span>
                  <input
                    type="color"
                    value={settings.customColors.text}
                    onChange={(e) => setSettings({
                      ...settings,
                      customColors: { ...settings.customColors, text: e.target.value }
                    })}
                    className="w-full h-10 rounded-lg mt-1"
                  />
                </label>
                <label className="block">
                  <span className="text-sm opacity-70">Incoming Bubble</span>
                  <input
                    type="color"
                    value={settings.customColors.incomingBubble}
                    onChange={(e) => setSettings({
                      ...settings,
                      customColors: { ...settings.customColors, incomingBubble: e.target.value }
                    })}
                    className="w-full h-10 rounded-lg mt-1"
                  />
                </label>
                <label className="block">
                  <span className="text-sm opacity-70">Outgoing Bubble</span>
                  <input
                    type="color"
                    value={settings.customColors.outgoingBubble}
                    onChange={(e) => setSettings({
                      ...settings,
                      customColors: { ...settings.customColors, outgoingBubble: e.target.value }
                    })}
                    className="w-full h-10 rounded-lg mt-1"
                  />
                </label>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: colors.incomingBubble }}>
            <span>Message Receipts</span>
            <button
              onClick={() => setSettings({ ...settings, showReceipts: !settings.showReceipts })}
              className="px-4 py-2 rounded-lg"
              style={{ backgroundColor: settings.showReceipts ? colors.outgoingBubble : colors.bg, color: settings.showReceipts ? '#fff' : colors.text }}
            >
              {settings.showReceipts ? 'On' : 'Off'}
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: colors.incomingBubble }}>
            <span>Blur Incoming Images</span>
            <button
              onClick={() => setSettings({ ...settings, blurIncomingImages: !settings.blurIncomingImages })}
              className="px-4 py-2 rounded-lg"
              style={{ backgroundColor: settings.blurIncomingImages ? colors.outgoingBubble : colors.bg, color: settings.blurIncomingImages ? '#fff' : colors.text }}
            >
              {settings.blurIncomingImages ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'profile') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.bg, color: colors.text }}>
        <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: colors.incomingBubble }}>
          <button onClick={() => setCurrentPage('home')} className="p-2 hover:opacity-80">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold flex-1">Profile</h1>
          <button onClick={() => {
            setUser(null);
            setCurrentPage('login');
          }} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: colors.incomingBubble }}>
            <LogOut size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <img src={user?.pfp} alt="Profile" className="w-32 h-32 rounded-full" />
              {editingProfile && (
                <label className="absolute bottom-0 right-0 p-2 rounded-full cursor-pointer" style={{ backgroundColor: colors.outgoingBubble }}>
                  <Image size={20} color="#fff" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setProfileForm({ ...profileForm, pfp: event.target.result });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
              )}
            </div>
            {editingProfile ? (
              <>
                <input
                  type="text"
                  placeholder="Display Name"
                  className="w-full p-3 rounded-lg outline-none"
                  style={{ backgroundColor: colors.incomingBubble, color: colors.text }}
                  value={profileForm.displayName || user?.displayName}
                  onChange={(e) => setProfileForm({ ...profileForm, displayName: e.target.value })}
                />
                <textarea
                  placeholder="Bio"
                  className="w-full p-3 rounded-lg outline-none"
                  style={{ backgroundColor: colors.incomingBubble, color: colors.text }}
                  value={profileForm.bio || user?.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  rows={3}
                />
                <div className="flex gap-3 w-full">
                  <button onClick={() => setEditingProfile(false)} className="flex-1 p-3 rounded-lg" style={{ backgroundColor: colors.incomingBubble }}>
                    Cancel
                  </button>
                  <button onClick={updateProfile} className="flex-1 p-3 rounded-lg" style={{ backgroundColor: colors.outgoingBubble, color: '#fff' }}>
                    Save
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold">{user?.displayName}</h2>
                <p className="opacity-70">@{user?.username}</p>
                <p className="text-center opacity-70">{user?.bio}</p>
                <button onClick={() => {
                  setEditingProfile(true);
                  setProfileForm({ displayName: user?.displayName, bio: user?.bio, pfp: user?.pfp });
                }} className="px-6 py-2 rounded-lg" style={{ backgroundColor: colors.outgoingBubble, color: '#fff' }}>
                  Edit Profile
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'serverProfile') {
    const server = servers.find(s => s.id === selectedChat?.serverId);
    if (!server) return <div style={{ backgroundColor: colors.bg, color: colors.text, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Server not found</div>;

    const leader = users.find(u => u.id === server.leader);
    const adminUsers = users.filter(u => server.admins.includes(u.id));
    const memberUsers = users.filter(u => server.members.includes(u.id));

    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.bg, color: colors.text }}>
        <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: colors.incomingBubble }}>
          <button onClick={() => setCurrentPage('chat')} className="p-2 hover:opacity-80">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold">#{server.name}</h1>
        </div>

        <div className="p-6 space-y-6">
          <div className="p-4 rounded-lg" style={{ backgroundColor: colors.incomingBubble }}>
            <p className="opacity-70">{server.description}</p>
            <p className="mt-2 text-sm opacity-50">{server.members.length}/{server.maxMembers} members</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Leader</h3>
            <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.incomingBubble }}>
              <img src={leader?.pfp} alt={leader?.displayName} className="w-8 h-8 rounded-full" />
              <span>{leader?.displayName}</span>
            </div>
          </div>

          {adminUsers.length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Admins</h3>
              <div className="grid grid-cols-2 gap-2">
                {adminUsers.map(u => (
                  <div key={u.id} className="flex items-center gap-2 p-2 rounded-lg" style={{ backgroundColor: colors.incomingBubble }}>
                    <img src={u.pfp} alt={u.displayName} className="w-6 h-6 rounded-full" />
                    <span className="text-sm">{u.displayName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-semibold mb-2">Members</h3>
            <div className="grid grid-cols-4 gap-2">
              {memberUsers.map(u => (
                <div key={u.id} className="flex flex-col items-center gap-1 p-2 rounded-lg" style={{ backgroundColor: colors.incomingBubble }}>
                  <img src={u.pfp} alt={u.displayName} className="w-12 h-12 rounded-full" />
                  <span className="text-xs truncate w-full text-center">{u.displayName}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <div>App loading...</div>;
};

export default MessagingApp;