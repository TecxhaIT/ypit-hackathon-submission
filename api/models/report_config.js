'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class report_config extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.report_template,{foreignKey:"template_id"})
      this.belongsTo(models.schools,{foreignKey:'school_id'})
    }
  }
  report_config.init({
    school_id: DataTypes.INTEGER,
    section_id:DataTypes.INTEGER, //focus saving configs also for sections
    acad_year_id: DataTypes.INTEGER,
    marking_period_id:DataTypes.INTEGER,
    template_id: DataTypes.INTEGER,
    theme: DataTypes.JSON,
    settings: DataTypes.JSON,
    meta:DataTypes.JSON,
  }, {
    sequelize,
    modelName: 'report_config',
    tableName: 'report_configs'
  });
  return report_config;
};