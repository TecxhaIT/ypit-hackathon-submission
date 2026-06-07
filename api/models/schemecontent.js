'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class schemeContent extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association 
      this.belongsTo(models.Scheme,{foreignKey:"schemeId"})
      this.belongsTo(models.resource,{foreignKey:"resource_id",as:'resource'})
    }
  }
  schemeContent.init({
    schemeId: DataTypes.INTEGER,
    content: DataTypes.JSON,
    isActive: DataTypes.BOOLEAN,
    term_type_id:DataTypes.INTEGER,
    school_id:DataTypes.INTEGER,
    resource_id: DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'schemeContent',
    tableName: 'schemeContents'
  });
  return schemeContent;
};