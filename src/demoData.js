// All the text here is made up for the demo.
// Try changing some of it while the site is running!

export const faqs = [
  {
    question: 'Where is my order?',
    answer: 'Demo orders usually arrive in 3 to 5 days. Ask in the chat to see a sample update.',
  },
  {
    question: 'How do I return an item?',
    answer: 'You can return a demo item within 30 days, as long as it is unused.',
  },
  {
    question: 'How do I contact support?',
    answer: 'Our pretend support team is available Monday to Friday, 9 am to 5 pm.',
  },
]

export const startingMessages = [
  { from: 'support', text: 'Hello! Welcome to Sahaay. How can I help you today?' },
  { from: 'customer', text: 'Hi, what can you help me with?' },
  { from: 'support', text: 'Ask me about an order, a return, or how to contact support.' },
]

export const orderUpdate = 'Sample order DEMO-1001 is on its way and should arrive in 2 days.'

// The chat looks for these words in a message and shows the matching reply.
// It checks from top to bottom and uses the first match.
export const replies = [
  {
    words: ['return', 'refund', 'exchange'],
    text: 'You can return a demo item within 30 days. Refunds take about 5 days.',
  },
  {
    words: ['order', 'delivery', 'package', 'track'],
    text: orderUpdate,
  },
  {
    words: ['contact', 'support', 'hours', 'human', 'agent'],
    text: 'Our pretend support team is available Monday to Friday, 9 am to 5 pm.',
  },
]

export const defaultReply =
  'Sorry, I only know a few demo answers. Try asking about an order, a return, or contacting support.'
