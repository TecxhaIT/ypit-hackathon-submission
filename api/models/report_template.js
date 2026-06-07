'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class report_template extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.SchoolOwner,{foreignKey:'owner_id'})
    }
  }
  report_template.init({
    name: DataTypes.STRING,
    path: DataTypes.STRING,
    mp_type: DataTypes.STRING,
    preview_img: DataTypes.STRING,
    description: DataTypes.TEXT,
    owner_id:DataTypes.INTEGER,
    meta:DataTypes.JSON
  }, {
    sequelize,
    modelName: 'report_template',
    tableName: 'report_templates'
  });
  return report_template;
};