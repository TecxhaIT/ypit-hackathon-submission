'use strict';


const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class dorms extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      dorms.belongsTo(models.schools,{foreignKey:'school_id',onDelete:'SET NULL'})
      // dorms.belongsTo(models.grade_levels,{foreignKey:'my_class_id',onDelete:'SET NULL'})
    }
  }
  dorms.init({
    school_id: DataTypes.INTEGER,
    name: DataTypes.STRING,
    description: DataTypes.STRING,
    owner_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'dorms',
    tableName: "Dorms"

  });
  return dorms;
  }