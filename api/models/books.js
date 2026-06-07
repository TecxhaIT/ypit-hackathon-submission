'use strict';

const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class books extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  books.init({
    name: DataTypes.STRING,
    my_class_id: DataTypes.INTEGER,
    description: DataTypes.STRING,
    author: DataTypes.STRING,
    book_type: DataTypes.STRING,
    url: DataTypes.STRING,
    location: DataTypes.STRING,
    total_copies: DataTypes.INTEGER,
    issued_copies: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'books',
    tableName: 'books'

  });
  return books;
  }