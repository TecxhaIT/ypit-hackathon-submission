'use strict';
 
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class resource_type extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  resource_type.init({
    name: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'resource_type',
    tableName: "resource_types"

  });

return resource_type;
}