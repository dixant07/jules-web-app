import React from 'react';

type MessageProps = {
  text: string;
  isSender: boolean;
};

const Message = ({ text, isSender }: MessageProps) => {
  const messageClass = isSender
    ? 'bg-blue-500 text-white self-end'
    : 'bg-gray-300 text-black self-start';

  return (
    <div className={`p-2 rounded-lg max-w-xs ${messageClass}`}>
      {text}
    </div>
  );
};

export default Message;
