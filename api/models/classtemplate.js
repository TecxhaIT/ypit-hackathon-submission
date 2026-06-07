'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class classTemplate extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.schoolType,{foreignKey:'school_Type_id'})
      // this.hasMany(models.subjects,{foreignKey:'class_id'})
      // this.hasMany(models.schemes,{foreignKey:'class_id'})
      // this.hasMany(models.classSubjects,{foreignKey:'class_id'})
      // this.hasMany(models.classSubjectTopics,{foreignKey:'class_id'})
    }
  }
  classTemplate.init({
    name: DataTypes.STRING,
    school_Type_id: DataTypes.INTEGER,
    level: DataTypes.INTEGER,
    description: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'classTemplate',
    tableName: 'classTemplates'
  });
  return classTemplate;
};