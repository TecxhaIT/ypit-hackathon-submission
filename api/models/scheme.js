'use strict';
const {ALIASES,path:aliasedPath} = require('../utils/dbAliases')

const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class scheme extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.schools,{foreignKey:"school_id"})
      this.belongsTo(models.grade_levels,{foreignKey:"class_id",as:ALIASES.CLASS})
      this.belongsTo(models.subjects,{foreignKey:"subject_id",as:ALIASES.SUBJECT})
      this.belongsTo(models.classTemplate,{foreignKey:'class_template_id',as:ALIASES.CLASSTEMPLATE})
    }
  }
  scheme.init({
    school_id: DataTypes.INTEGER,
    class_id: DataTypes.INTEGER,
    subject_id: DataTypes.INTEGER,
    school_type_id:DataTypes.INTEGER,
    country_name:DataTypes.STRING,
    class_template_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Scheme',
    tableName: 'schemes'
  });
  return scheme;
};