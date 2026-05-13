  
  
  class config {
  
   static getConfig(){
  
  const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'excoba1927#',
  database: 'local_library',
  multipleStatements: true // Allows running multiple queries in one string if needed
  };
  
  return dbConfig;
  }
  
  }
  
  
  module.exports = config;