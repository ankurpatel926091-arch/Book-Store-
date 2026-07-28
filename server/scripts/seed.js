require('dotenv').config();
const mongoose = require('mongoose');

// Import actual models
const Category = require('../models/Category');
const Book = require('../models/Book');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bookstore';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB Connected for Seeding...');

    // Clear existing data
    await Category.deleteMany();
    await Book.deleteMany();
    console.log('Cleared existing Categories and Books');

    // Create Categories using .create() to trigger pre-save hooks (slugs)
    const catData = [
      { name: 'Fiction', description: 'Imaginative and creative stories' },
      { name: 'Science', description: 'Explore the universe and nature' },
      { name: 'Biography', description: 'Real stories of incredible people' },
      { name: 'Technology', description: 'Tech, coding, and future' }
    ];
    
    const categories = [];
    for (const c of catData) {
      categories.push(await Category.create(c));
    }
    console.log('Added Categories');

    // Create Books
    await Book.create([
      // --- FICTION ---
      {
        title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: categories[0]._id,
        price: 15.99, discountPrice: 12.99, stock: 50, ISBN: '9780743273565', publisher: 'Scribner',
        publicationDate: new Date('1925-04-10'), description: 'A novel about the American Dream in the 1920s.',
        coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.5, numReviews: 120, isFeatured: true, isPopular: true, isBestseller: true
      },
      {
        title: '1984', author: 'George Orwell', category: categories[0]._id,
        price: 14.99, stock: 60, ISBN: '9780451524935', publisher: 'Signet Classic',
        publicationDate: new Date('1949-06-08'), description: 'Dystopian social science fiction novel and cautionary tale.',
        coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.8, numReviews: 310, isFeatured: false, isPopular: true, isBestseller: true
      },
      {
        title: 'To Kill a Mockingbird', author: 'Harper Lee', category: categories[0]._id,
        price: 18.99, discountPrice: 14.99, stock: 45, ISBN: '9780060935467', publisher: 'Harper Perennial',
        publicationDate: new Date('1960-07-11'), description: 'A novel of warmth and humor despite dealing with serious issues.',
        coverImage: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.9, numReviews: 450, isFeatured: true, isPopular: true, isBestseller: true
      },
      {
        title: 'The Catcher in the Rye', author: 'J.D. Salinger', category: categories[0]._id,
        price: 13.99, stock: 20, ISBN: '9780316769174', publisher: 'Little, Brown',
        publicationDate: new Date('1951-07-16'), description: 'The story of Holden Caulfield.',
        coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.2, numReviews: 180, isFeatured: false, isPopular: false, isBestseller: false
      },
      {
        title: 'Pride and Prejudice', author: 'Jane Austen', category: categories[0]._id,
        price: 12.99, discountPrice: 9.99, stock: 80, ISBN: '9780141439518', publisher: 'Penguin Classics',
        publicationDate: new Date('1813-01-28'), description: 'A romantic novel of manners.',
        coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.7, numReviews: 320, isFeatured: false, isPopular: true, isBestseller: true
      },

      // --- SCIENCE ---
      {
        title: 'A Brief History of Time', author: 'Stephen Hawking', category: categories[1]._id,
        price: 18.99, stock: 30, ISBN: '9780553380163', publisher: 'Bantam',
        publicationDate: new Date('1988-03-01'), description: 'Cosmology for everyone.',
        coverImage: 'https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.8, numReviews: 85, isFeatured: true, isPopular: false, isBestseller: true
      },
      {
        title: 'Cosmos', author: 'Carl Sagan', category: categories[1]._id,
        price: 21.99, discountPrice: 18.99, stock: 40, ISBN: '9780345331359', publisher: 'Ballantine Books',
        publicationDate: new Date('1980-01-01'), description: 'The story of fifteen billion years of cosmic evolution.',
        coverImage: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.9, numReviews: 500, isFeatured: true, isPopular: true, isBestseller: true
      },
      {
        title: 'The Selfish Gene', author: 'Richard Dawkins', category: categories[1]._id,
        price: 17.99, stock: 25, ISBN: '9780199291151', publisher: 'Oxford University Press',
        publicationDate: new Date('1976-01-01'), description: 'Evolution viewed from the perspective of the gene.',
        coverImage: 'https://images.unsplash.com/photo-1530982011887-3cc11cc85693?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.6, numReviews: 200, isFeatured: false, isPopular: false, isBestseller: false
      },
      {
        title: 'Sapiens', author: 'Yuval Noah Harari', category: categories[1]._id,
        price: 24.99, discountPrice: 20.99, stock: 100, ISBN: '9780062316097', publisher: 'Harper',
        publicationDate: new Date('2015-02-10'), description: 'A brief history of humankind.',
        coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.7, numReviews: 890, isFeatured: true, isPopular: true, isBestseller: true
      },

      // --- BIOGRAPHY ---
      {
        title: 'Steve Jobs', author: 'Walter Isaacson', category: categories[2]._id,
        price: 24.99, discountPrice: 19.99, stock: 25, ISBN: '9781451648539', publisher: 'Simon & Schuster',
        publicationDate: new Date('2011-10-24'), description: 'The exclusive biography of Steve Jobs.',
        coverImage: 'https://images.unsplash.com/photo-1588716591825-9df038c8c227?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.6, numReviews: 210, isFeatured: false, isPopular: true, isBestseller: false
      },
      {
        title: 'Becoming', author: 'Michelle Obama', category: categories[2]._id,
        price: 22.99, stock: 70, ISBN: '9781524763138', publisher: 'Crown',
        publicationDate: new Date('2018-11-13'), description: 'An intimate, powerful, and inspiring memoir.',
        coverImage: 'https://images.unsplash.com/photo-1511108690759-009324a90311?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.9, numReviews: 600, isFeatured: true, isPopular: true, isBestseller: true
      },
      {
        title: 'Einstein', author: 'Walter Isaacson', category: categories[2]._id,
        price: 20.99, discountPrice: 15.99, stock: 15, ISBN: '9780743264730', publisher: 'Simon & Schuster',
        publicationDate: new Date('2007-04-17'), description: 'His Life and Universe.',
        coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.7, numReviews: 180, isFeatured: false, isPopular: false, isBestseller: false
      },
      {
        title: 'The Diary of a Young Girl', author: 'Anne Frank', category: categories[2]._id,
        price: 11.99, stock: 55, ISBN: '9780553296983', publisher: 'Bantam',
        publicationDate: new Date('1947-06-25'), description: 'The writings from the Dutch language diary kept by Anne Frank.',
        coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.8, numReviews: 450, isFeatured: false, isPopular: true, isBestseller: true
      },

      // --- TECHNOLOGY ---
      {
        title: 'Clean Code', author: 'Robert C. Martin', category: categories[3]._id,
        price: 39.99, stock: 100, ISBN: '9780132350884', publisher: 'Prentice Hall',
        publicationDate: new Date('2008-08-01'), description: 'A Handbook of Agile Software Craftsmanship.',
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.9, numReviews: 350, isFeatured: true, isPopular: true, isBestseller: true
      },
      {
        title: 'The Pragmatic Programmer', author: 'Andrew Hunt', category: categories[3]._id,
        price: 45.99, discountPrice: 40.99, stock: 80, ISBN: '9780135957059', publisher: 'Addison-Wesley',
        publicationDate: new Date('1999-10-20'), description: 'Your journey to mastery.',
        coverImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.8, numReviews: 290, isFeatured: true, isPopular: true, isBestseller: true
      },
      {
        title: 'Design Patterns', author: 'Erich Gamma', category: categories[3]._id,
        price: 54.99, stock: 40, ISBN: '9780201633610', publisher: 'Addison-Wesley',
        publicationDate: new Date('1994-10-31'), description: 'Elements of Reusable Object-Oriented Software.',
        coverImage: 'https://images.unsplash.com/photo-1618477247222-ac60c6470c84?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.6, numReviews: 410, isFeatured: false, isPopular: false, isBestseller: true
      },
      {
        title: 'Grokking Algorithms', author: 'Aditya Bhargava', category: categories[3]._id,
        price: 34.99, discountPrice: 28.99, stock: 65, ISBN: '9781617292231', publisher: 'Manning',
        publicationDate: new Date('2016-05-01'), description: 'An illustrated guide for programmers.',
        coverImage: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.7, numReviews: 150, isFeatured: true, isPopular: true, isBestseller: false
      },
      {
        title: 'You Don\'t Know JS', author: 'Kyle Simpson', category: categories[3]._id,
        price: 29.99, stock: 120, ISBN: '9781491904244', publisher: 'O\'Reilly',
        publicationDate: new Date('2015-12-27'), description: 'Up & Going.',
        coverImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        ratings: 4.8, numReviews: 600, isFeatured: false, isPopular: true, isBestseller: true
      }
    ]);
    console.log('Added Books');
    console.log('Database Seeding Completed Successfully! 🎉');
    
    process.exit();
  } catch (error) {
    console.error('Error with Seeding Data:', error);
    process.exit(1);
  }
};

seedData();
