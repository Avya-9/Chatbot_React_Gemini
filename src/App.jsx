import {useEffect, useRef,useState} from "react";
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/ChatForm";
import ChatMessage from "./components/ChatMessage";
import { DataDocs } from "./DataDoc"

const App = () => {
  const [chatHistory,setChatHistory]=useState([
    {
      hideInChat:true,
      role:"model",
      text: DataDocs
    },  
  ]);
  const chatBodyRef= useRef();

  const generateBotResponse = async (history) => {
    //helper function to update chat history
    const updateHistory=(text, isError=false) => {
      setChatHistory(prev => [...prev.filter(msg => msg.text !== "Thinking..."),{role: "model",text,isError}]);
    }
    //format chat history for api request
    history= history.map(({role,text})=> ({role,parts:[{text}]}));
    const requestOptions={
      method: "POST",
      headers: {
        "x-goog-api-key" : "AIzaSyAVJ1Oya4UDmDgWuFEzLOh47SGUWkD4IbQ",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({contents: history, generationConfig: { temperature: 0.7 }}),
    };

    try{
      //make api call to get bot's response
      const response= await fetch(import.meta.env.VITE_API_URL,requestOptions);
      const data = await response.json();
      if(!response.ok) throw new Error(data.error.message || "Something went wrong");
      
      //Clean and update chat history with bots response
      const apiResponseText = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g,"$1").trim();
      updateHistory(apiResponseText);
    }catch(error){
      updateHistory(error.message,true);
    }
  };

  useEffect(() =>{
    //Auto-scroll whenever chat history updates
    chatBodyRef.current.scrollTo({top: chatBodyRef.current.scrolHeight,behavior:"smooth"})
  },[chatHistory]);

  return (
    <div className="container">
      <div className="chatbot-popup">
        {/* Chatbot Header */}
        <div className="chat-header">
          <div className="header-info">
            <ChatbotIcon/>
            <h2 className="logo-text">
              Chatbot
            </h2>
          </div>
          <button className="material-symbols-rounded">keyboard_arrow_down</button>
        </div>
        {/* Chatbot Body */}
        <div ref={chatBodyRef} className="chat-body">
        <div className="message bot-message">
          <ChatbotIcon/>
          <p className="message-text">
            How may I help you?
          </p>
        </div>
        {/* Render the chat history dynamically */}
        {chatHistory.map((chat,index) => (
          <ChatMessage key={index} chat={chat}/>
        ))}
      </div>
      {/* chatbot Footer*/}
      <div className="chat-footer">
        <ChatForm chatHistory={chatHistory} setChatHistory={setChatHistory} generateBotResponse={generateBotResponse}/>
      </div>
      </div>
    </div>
  );
};

export default App;
