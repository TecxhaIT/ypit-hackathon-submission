'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class course_modules extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.courses, { foreignKey: 'course_id' });
      this.belongsTo(models.lesson_plan, { foreignKey: 'lesson_id' });
      this.hasMany(models.module_lessons, { foreignKey: 'module_id',as:'lessons' });
      this.hasMany(models.module_access_conditions, { foreignKey: 'module_id',as:'access_conditions' });
    }
  }
  course_modules.init({
    title: DataTypes.STRING,
    description: DataTypes.STRING,
    status: DataTypes.STRING,
    is_published: DataTypes.BOOLEAN,
    course_id: DataTypes.INTEGER,
    lesson_id: DataTypes.INTEGER,
    sort: DataTypes.INTEGER,
    metadata: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'course_modules',
  });
  return course_modules;
};