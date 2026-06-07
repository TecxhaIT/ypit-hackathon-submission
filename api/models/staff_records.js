'use strict';
 const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class staff_records extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  staff_records.init({
    user_id: DataTypes.INTEGER,
    code: DataTypes.STRING,
    emp_date: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'staff_records',
    tableName: "staff_records"

  });
return staff_records;
}