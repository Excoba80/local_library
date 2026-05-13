	


 class createAuthorTable{
	

 static sql(){
	 
	 
  const field = `
    CREATE TABLE IF NOT EXISTS authors (
   	id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
	family_name VARCHAR(100) NOT NULL,
	date_of_birth DATE NOT NULL,
	date_of_death DATE NOT NULL
  );`   
    
  return field;	 
 }	 
 }


module.exports = createAuthorTable;





