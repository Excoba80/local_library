

module.exports = (books) => [
  { 
    book: books[0], 
    imprint: "London Gollancz, 2014.", 
    due_back: false, // Will trigger: new Date()
    status: "Available" 
  },
  { 
    book: books[1], 
    imprint: "Gollancz, 2011.", 
    due_back: false, 
    status: "Loaned" 
  },
  { 
    book: books[2], 
    imprint: "Gollancz, 2015.", 
    due_back: false, 
    status: false     // Will trigger: 'Maintenance'
  },
  { 
    book: books[3], 
    imprint: "New York Tom Doherty Associates, 2016.", 
    due_back: false, 
    status: "Available" 
  },
  // ... and so on for the rest
  { 
    book: books[0], 
    imprint: "Imprint XXX2", 
    due_back: false, 
    status: false 
  }
];