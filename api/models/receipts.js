'use strict';
 
  const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class receipts extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  receipts.init({
    pr_id: DataTypes.INTEGER,
    amt_paid: DataTypes.INTEGER,
    balance: DataTypes.INTEGER,
    year: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'receipts',
    tableName: "receipts"

  });
return receipts;
}