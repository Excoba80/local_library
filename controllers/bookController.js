const Book = require("../models/book");
const Author = require("../models/author");
const Genre = require("../models/genre");
const BookInstance = require("../models/bookinstance");

const { body, validationResult } = require("express-validator");
const asyncHandler = require("express-async-handler");

// GET home page.
exports.index = asyncHandler(async (req, res, next) => {
  const [
    numBooks,
    numBookInstances,
    numAvailableBookInstances,
    numAuthors,
    numGenres,
  ] = await Promise.all([
    Book.count(),
    BookInstance.count(),
    BookInstance.countAvailable(),
    Author.count(),
    Genre.count(),
  ]);

  res.render("index", {
    title: "Local Library Home",
    book_count: numBooks,
    book_instance_count: numBookInstances,
    book_instance_available_count: numAvailableBookInstances,
    author_count: numAuthors,
    genre_count: numGenres,
  });
});

// Display list of all books.
exports.book_list = asyncHandler(async (req, res, next) => {
  const allBooks = await Book.findAll();

  res.render("book_list", {
    title: "Book List",
    book_list: allBooks,
  });
});

// Display detail page for a specific book.
exports.book_detail = asyncHandler(async (req, res, next) => {
  const [book, bookInstances] = await Promise.all([
    Book.findBookGenreById(req.params.id),
    BookInstance.findByBookId(req.params.id),
  ]);

  if (book === null) {
    const err = new Error("Book not found");
    err.status = 404;
    return next(err);
  }

  res.render("book_detail", {
    title: book.title,
    book: book,
    book_instances: bookInstances,
  });
});

// Display book create form on GET.
exports.book_create_get = asyncHandler(async (req, res, next) => {
  const [allAuthors, allGenres] = await Promise.all([
    Author.findAll(),
    Genre.findAll(),
  ]);

  res.render("book_form", {
    title: "Create Book",
    authors: allAuthors,
    genres: allGenres,
  });
});

// Handle book create on POST.
exports.book_create_post = [
  (req, res, next) => {
    if (!(req.body.genre instanceof Array)) {
      if (typeof req.body.genre === "undefined") req.body.genre = [];
      else req.body.genre = new Array(req.body.genre);
    }
    next();
  },

  body("title", "Title must not be empty.").trim().isLength({ min: 1 }).escape(),
  body("author", "Author must not be empty.").trim().isLength({ min: 1 }).escape(),
  body("summary", "Summary must not be empty.").trim().isLength({ min: 1 }).escape(),
  body("isbn", "ISBN must not be empty").trim().isLength({ min: 1 }).escape(),
  body("genre.*").escape(),

  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    const book = new Book(req.body);

    if (!errors.isEmpty()) {
      const [allAuthors, allGenres] = await Promise.all([
        Author.findAll(), // Fixed typo from findAAll
        Genre.findAll(),  // Fixed typo from findAAll
      ]);

      for (const genre of allGenres) {
        if (book.genre.indexOf(genre._id) > -1) {
          genre.checked = "true";
        }
      }

      res.render("book_form", {
        title: "Create Book",
        authors: allAuthors,
        genres: allGenres,
        book: book,
        errors: errors.array(),
      });
    } else {
      const newId = await Book.create(book);
      res.redirect(`/catalog/book/${newId}`);
    }
  }),
];

// Display book delete form on GET.
exports.book_delete_get = asyncHandler(async (req, res, next) => {
  const [book, allBookInstances] = await Promise.all([
    Book.findById(req.params.id),
    BookInstance.findByBookId(req.params.id),
  ]);

  if (book === null) {
    res.redirect("/catalog/books");
    return;
  }

  res.render("book_delete", {
    title: "Delete Book",
    book: book,
    book_instances: allBookInstances,
  });
});

// Handle book delete on POST.
exports.book_delete_post = asyncHandler(async (req, res, next) => {
  const [book, allBookInstance] = await Promise.all([
    Book.findById(req.params.id),
    BookInstance.findByBookId(req.params.id),
  ]);

  if (allBookInstance.length > 0) {
    res.render("book_delete", {
      title: "Delete Book",
      book: book,
      book_instances: allBookInstance,
    });
    return;
  } else {
    await Book.deleteById(req.params.id); // Added await
    res.redirect("/catalog/books");
  }
});

// Display book update form on GET.
exports.book_update_get = asyncHandler(async (req, res, next) => {
  const [book, allAuthors, allGenres, bookGenres] = await Promise.all([
    Book.findById(req.params.id),
    Author.findAll(),
    Genre.findAll(),
    Genre.findByBookId ? Genre.findByBookId(req.params.id) : [], // Ensure this method exists or use a logic that works for your SQL
  ]);

  if (book === null) {
    const err = new Error("Book not found");
    err.status = 404;
    return next(err);
  }

  // Mark selected genres as 'checked'
  for (const genre of allGenres) {
    for (const bookGenre of bookGenres) {
      if (genre.id.toString() === bookGenre.id.toString()) {
        genre.checked = "true";
      }
    }
  }

  res.render("book_form", {
    title: "Update Book",
    authors: allAuthors,
    genres: allGenres,
    book: book,
  });
});

// Handle book update on POST.
exports.book_update_post = [
  (req, res, next) => {
    if (!(req.body.genre instanceof Array)) {
      if (typeof req.body.genre === "undefined") req.body.genre = [];
      else req.body.genre = [req.body.genre];
    }
    next();
  },

  body("title", "Title must not be empty.").trim().isLength({ min: 1 }).escape(),
  body("author", "Author must not be empty.").trim().isLength({ min: 1 }).escape(),
  body("summary", "Summary must not be empty.").trim().isLength({ min: 1 }).escape(),
  body("isbn", "ISBN must not be empty").trim().isLength({ min: 1 }).escape(),
  body("genre.*").escape(),

  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    const book = new Book(req.body);

    if (!errors.isEmpty()) {
      const [allAuthors, allGenres] = await Promise.all([
        Author.findAll(),
        Genre.findAll(), 
      ]);

      for (const genre of allGenres) {
        if (book.genre && book.genre.indexOf(genre.id.toString()) > -1) {
          genre.checked = "true";
        }
      }

      res.render("book_form", {
        title: "Update Book",
        authors: allAuthors,
        genres: allGenres,
        book: book,
        errors: errors.array(),
      });
      return; 
    } else {
      await Book.updateById(req.params.id, book);
      res.redirect(`/catalog/book/${req.params.id}`);
    }
  }),
];