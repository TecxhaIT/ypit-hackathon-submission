'use strict';

const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class book_requests extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  book_requests.init({
    book_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER,
    start_date: DataTypes.STRING,
    end_date: DataTypes.STRING,
    returned: DataTypes.STRING,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'book_requests',
    tableName: 'book_requests'
  });

  return book_requests;
  }