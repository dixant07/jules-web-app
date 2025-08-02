export type User = {
  id: number;
  name: string;
  avatar?: string;
};

export type Message = {
  id: number;
  text: string;
  sender: User;
  timestamp: string;
};

export type Conversation = {
  id: number;
  participants: User[];
  messages: Message[];
};

const users: User[] = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 3, name: 'Charlie' },
  { id: 100, name: 'You' }, // Current user
];

const conversations: Conversation[] = [
  {
    id: 1,
    participants: [users[0], users[3]],
    messages: [
      { id: 1, text: 'Hello!', sender: users[0], timestamp: '10:00 AM' },
      { id: 2, text: 'Hi there!', sender: users[3], timestamp: '10:01 AM' },
      { id: 3, text: 'How are you?', sender: users[0], timestamp: '10:02 AM' },
      { id: 4, text: 'I am good, thanks! And you?', sender: users[3], timestamp: '10:03 AM' },
    ],
  },
  {
    id: 2,
    participants: [users[1], users[3]],
    messages: [
      { id: 5, text: 'Hey, are you free this weekend?', sender: users[1], timestamp: '11:30 AM' },
      { id: 6, text: 'Not sure yet, why?', sender: users[3], timestamp: '11:31 AM' },
    ],
  },
  {
    id: 3,
    participants: [users[2], users[3]],
    messages: [
        { id: 7, text: 'Project update?', sender: users[2], timestamp: '2:00 PM' }
    ],
  },
];

export const mockUsers = users;
export const mockConversations = conversations;
export const currentUser = users.find(u => u.id === 100) as User;
