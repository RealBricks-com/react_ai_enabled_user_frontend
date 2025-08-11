import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Send, Trash2, Bot, User, Sparkles, Home, Building } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

const AIChat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Hi! I'm your AI assistant for property search. I can help you find properties using natural language. Try asking me something like 'I need a 2BHK apartment in Pune with parking and swimming pool'.",
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initialize WebSocket connection to FastAPI backend
    const connectWebSocket = () => {
      try {
        // Replace with your FastAPI WebSocket URL
        const wsUrl = 'ws://localhost:8000/ws/chat'; // Update this URL
        wsRef.current = new WebSocket(wsUrl);

        wsRef.current.onopen = () => {
          setIsConnected(true);
          console.log('Connected to AI chat server');
        };

        wsRef.current.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            setIsTyping(false);

            // If you want to show user messages only once when sending,
            // skip duplicates coming from backend echo:
            if (data.role === "user") {
              // Skip echoed user messages from backend to avoid duplicates
              return;
            }

            const newMessage: Message = {
              id: Date.now().toString(),
              content: data.content || "I received your message but had trouble processing it.",
              isUser: false, // Since backend messages with role "assistant"
              timestamp: new Date(),
            };

            setMessages((prev) => [...prev, newMessage]);
          } catch (error) {
            console.error("Failed to parse websocket message:", error);
          }
        };

        wsRef.current.onclose = () => {
          setIsConnected(false);
          console.log('Disconnected from AI chat server');
        };

        wsRef.current.onerror = (error) => {
          console.error('WebSocket error:', error);
          setIsConnected(false);
          setIsTyping(false);
        };
      } catch (error) {
        console.error('Failed to connect to WebSocket:', error);
        setIsConnected(false);
      }
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const sendMessage = () => {
    if (!currentMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: currentMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsTyping(true);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        message: currentMessage,
        timestamp: new Date().toISOString()
      }));
    } else {
      // Fallback for when WebSocket is not connected
      setIsTyping(false);
      const fallbackMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "I'm currently unable to connect to the AI server. Please check your connection and try again.",
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, fallbackMessage]);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: '1',
        content: "Chat cleared! How can I help you find your perfect property today?",
        isUser: false,
        timestamp: new Date()
      }
    ]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickQuestions = [
    "Show me 2BHK apartments under ₹1 crore",
    "I need a property with swimming pool",
    "Find properties in Pune with parking",
    "Show luxury apartments with gym facilities"
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 py-6 sm:py-8 border-b">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 sm:space-y-4">
            <div className="flex items-center justify-center gap-2 mb-2 sm:mb-4 flex-wrap">
              <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">AI Property Chat</h1>
            </div>
            <p className="text-sm sm:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
              Chat with our AI assistant to find properties using natural language
            </p>
            <div className="flex items-center justify-center gap-2">
              <Badge variant={isConnected ? "default" : "secondary"} className="flex items-center gap-1 text-xs sm:text-sm">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
                {isConnected ? 'Connected' : 'Connecting...'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 sm:py-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">

            {/* Quick Links Sidebar */}
            <div className="lg:col-span-1 space-y-4 order-2 lg:order-1">
              <Card className="p-3 sm:p-4">
                <h3 className="font-semibold mb-3 text-sm sm:text-base">Quick Navigation</h3>
                <div className="space-y-2">
                  <Link to="/properties">
                    <Button variant="outline" className="w-full justify-start text-xs sm:text-sm">
                      <Building className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      Browse Properties
                    </Button>
                  </Link>
                  <Link to="/developers">
                    <Button variant="outline" className="w-full justify-start text-xs sm:text-sm">
                      <User className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      View Developers
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button variant="outline" className="w-full justify-start text-xs sm:text-sm">
                      <Home className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      Home
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="p-3 sm:p-4 hidden sm:block">
                <h3 className="font-semibold mb-3 text-sm sm:text-base">Quick Questions</h3>
                <div className="space-y-2">
                  {quickQuestions.map((question, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      size="sm"
                      className="w-full text-left justify-start h-auto p-2 text-xs whitespace-normal"
                      onClick={() => setCurrentMessage(question)}
                    >
                      "{question}"
                    </Button>
                  ))}
                </div>
              </Card>
            </div>

            {/* Chat Interface */}
            <div className="lg:col-span-3 order-1 lg:order-2">
              <Card className="h-[70vh] sm:h-[600px] lg:h-[700px] flex flex-col">
                {/* Chat Header */}
                <div className="p-3 sm:p-4 border-b flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                    <span className="font-medium text-sm sm:text-base">AI Assistant</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearChat}
                    className="flex items-center gap-1 text-xs sm:text-sm"
                  >
                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Clear Chat</span>
                  </Button>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-3 sm:p-4">
                  <div className="space-y-3 sm:space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex gap-2 sm:gap-3 ${message.isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        {!message.isUser && (
                          <Avatar className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0">
                            <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                              <Bot className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
                            </div>
                          </Avatar>
                        )}

                        <div className={`max-w-[85%] sm:max-w-[80%] ${message.isUser ? 'order-first' : ''}`}>
                          <div
                            className={`rounded-lg p-2 sm:p-3 ${message.isUser
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                              }`}
                          >
                            <p className="text-xs sm:text-sm whitespace-pre-wrap break-words">{message.content}</p>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>

                        {message.isUser && (
                          <Avatar className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0">
                            <div className="w-full h-full bg-accent/10 flex items-center justify-center">
                              <User className="h-3 w-3 sm:h-4 sm:w-4 text-accent" />
                            </div>
                          </Avatar>
                        )}
                      </div>
                    ))}

                    {isTyping && (
                      <div className="flex gap-2 sm:gap-3 justify-start">
                        <Avatar className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0">
                          <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                            <Bot className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
                          </div>
                        </Avatar>
                        <div className="bg-muted rounded-lg p-2 sm:p-3">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Input */}
                <div className="p-3 sm:p-4 border-t">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Textarea
                      value={currentMessage}
                      onChange={(e) => setCurrentMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me about properties... e.g., 'I need a 2BHK in Pune with parking'"
                      className="flex-1 min-h-[44px] max-h-32 resize-none text-sm"
                      disabled={!isConnected}
                      rows={1}
                      onInput={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        target.style.height = 'auto';
                        target.style.height = Math.min(target.scrollHeight, 128) + 'px';
                      }}
                    />
                    <Button
                      onClick={sendMessage}
                      disabled={!currentMessage.trim() || !isConnected}
                      size="icon"
                      className="w-11 h-11 sm:w-10 sm:h-10 flex-shrink-0"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Press Enter to send • Ask in natural language
                  </p>
                </div>
              </Card>
            </div>
          </div>

          {/* Mobile Quick Questions */}
          <div className="mt-4 sm:hidden">
            <Card className="p-3">
              <h3 className="font-semibold mb-3 text-sm">Quick Questions</h3>
              <div className="grid grid-cols-1 gap-2">
                {quickQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    size="sm"
                    className="text-left justify-start h-auto p-2 text-xs whitespace-normal"
                    onClick={() => setCurrentMessage(question)}
                  >
                    "{question}"
                  </Button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;