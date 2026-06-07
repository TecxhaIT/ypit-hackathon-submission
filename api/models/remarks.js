'use strict';
 
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class remarks extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.Grade,{foreignKey:'grade_id'})
      this.belongsTo(models.schools,{foreignKey:'school_id'})
    }
  }
  remarks.init({
    remark: DataTypes.STRING,
    userType: DataTypes.STRING,
    grade_id: DataTypes.INTEGER,
    school_id: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'remarks',
    tableName: "remarks"

  });
return remarks;
}