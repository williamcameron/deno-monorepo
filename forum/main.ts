export interface Post {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}
export interface Thread {
  id: string;
  title: string;
  posts: Post[];
}
export const seedThreads: Thread[] = [
  {
    id: "welcome",
    title: "Welcome to the board! Introduce yourself",
    posts: [{
      id: "welcome-post",
      author: "admin",
      body:
        "Welcome to The Common Room! Pull up a chair, say hello, and tell us a little about yourself.\n\nPlease be kind to your fellow members. :) ",
      createdAt: "2024-03-12T10:30:00Z",
    }, {
      id: "welcome-reply",
      author: "pixelpete",
      body:
        "Hello everyone! Glad to be here. Anyone else miss the old days of the web?",
      createdAt: "2024-03-13T14:15:00Z",
    }],
  },
  {
    id: "web",
    title: "What are you working on lately?",
    posts: [{
      id: "web-post",
      author: "webwanderer",
      body:
        "Share your projects, big or small. Personal websites, hobbies, or anything else you're excited about!",
      createdAt: "2024-03-10T16:45:00Z",
    }],
  },
  {
    id: "music",
    title: "The music recommendations thread",
    posts: [{
      id: "music-post",
      author: "cassettekid",
      body:
        "What's been on repeat for you lately? I'm looking for something new to listen to.",
      createdAt: "2024-03-08T09:20:00Z",
    }],
  },
];
export function makePost(author: string, body: string): Post {
  return {
    id: crypto.randomUUID(),
    author,
    body: body.trim(),
    createdAt: new Date().toISOString(),
  };
}
