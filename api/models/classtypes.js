'use strict';

  const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class Classtypes extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Classtypes.init({
    name: DataTypes.STRING,
    code: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Classtypes',
    tableName: "Classtypes"

  });
  return Classtypes;
  }