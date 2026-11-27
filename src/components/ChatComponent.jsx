import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { createSocketConnection } from "../utils/Socket";
import { useSelector } from "react-redux";
import axios from "axios";
import BASE_URL from "../utils/constants";

export const ChatComponent = () => {
  const { toUserId } = useParams();
  console.log(toUserId);
  const user = useSelector((store) => store.userStore.userState);
  const userId = user?._id;
  const [messages, setMessages] = useState("");
  const [newMessage,setNewMessage] = useState("");



  const fetchChatMessages = async()=>{
    const chat = await axios.get(BASE_URL + "chat/" + toUserId,{
      withCredentials:true,
    });

    const chatMessages = chat?.data?.messages.map((msg)=>{
      const {senderId,text} = msg;
      return {firstName : senderId?.firstName,lastName:senderId?.lastName,
        text
      }
    })
    setMessages(chatMessages)
  }

  useEffect(()=>{
    fetchChatMessages();
  },[])

  useEffect(() => {
    if (!userId) return;
    const socket = createSocketConnection();

    socket.emit("joinChat", {
      firstName: user.firstName,
      lastName:user.lastName,
      userId,
      toUserId,
    });

    socket.on("messageRecieved",({firstName,lastName,text})=>{
      console.log(firstName + ' ' + text);
      setMessages((messages)=>[...messages,{firstName,lastName,text}])
    })

    return () => {
      socket.disconnect();
    }

  }, [userId, toUserId]);

  const sendMessage = ()=>{
    const socket = createSocketConnection();
    socket.emit('sendMessage',{
      firstName:user.firstName,
      lastName:user.lastName,
      userId,
      toUserId,
      text:newMessage
    })
    setNewMessage(" ");
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] w-full max-w-5xl flex-col overflow-hidden  bg-slate-900 shadow-xl p-7.5 rounded-[110px]">
      {/* Chat Header */}
      <div className="flex items-center gap-3 border-b border-slate-700 bg-slate-800 px-6 py-4">
        <img
          src="https://img.daisyui.com/images/profile/demo/kenobee@192.webp"
          alt="Profile"
          className="h-11 w-11 rounded-full object-cover"
        />
        <div>
          <h2 className="font-semibold text-white">Obi-Wan Kenobi</h2>
          <p className="text-xs text-green-400">Online</p>
        </div>
      </div>

      {/* Conversation */}
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
        {messages && messages.map((msg) => {
          return (
            <>
              <div className={`chat ${user.firstName===msg.firstName?'chat-end':'chat-start'}`}>
                <div className="chat-image avatar">
                  <div className="w-10 rounded-full">
                    <img
                      alt="Obi-Wan Kenobi"
                      src="https://img.daisyui.com/images/profile/demo/kenobee@192.webp"
                    />
                  </div>
                </div>
                <div className="chat-header mb-1 text-slate-300">
                  {`${msg.firstName} ${msg.lastName}`}
                  <time className="ml-2 text-xs opacity-50">12:45</time>
                </div>
                <div className="chat-bubble bg-slate-700 text-white">
                  {msg.text}
                </div>
                <div className="chat-footer text-slate-400 opacity-70">
                  Delivered
                </div>
              </div>

             {/*  <div className="chat chat-end">
                <div className="chat-image avatar">
                  <div className="w-10 rounded-full">
                    <img
                      alt="Anakin"
                      src="https://img.daisyui.com/images/profile/demo/anakeen@192.webp"
                    />
                  </div>
                </div>
                <div className="chat-header mb-1 text-slate-300">
                  Anakin
                  <time className="ml-2 text-xs opacity-50">12:46</time>
                </div>
                <div className="chat-bubble bg-blue-600 text-white">
                  I hate you!
                </div>
                <div className="chat-footer text-slate-400 opacity-70">
                  Seen at 12:46
                </div>
              </div> */}
            </>
          );
        })}
      </div>

      {/* Message Input */}
      <div className="border-t border-slate-700 bg-slate-800 p-4">
        <form className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Type your message..."
            className="input w-full border-slate-600 bg-slate-700 text-white placeholder:text-slate-400 focus:outline-none"
            value={newMessage}
            onChange={(e)=>setNewMessage(e.target.value)}
          />
          <button
            type="button"
            className="btn border-0 bg-blue-600 text-white hover:bg-blue-700"
            onClick={sendMessage}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};
