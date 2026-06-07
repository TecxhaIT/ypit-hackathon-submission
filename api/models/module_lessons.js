'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class module_lessons extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.courses, { foreignKey: 'course_id' });
      this.belongsTo(models.course_modules, { foreignKey: 'module_id' });
      this.belongsTo(models.local_quiz, { foreignKey: 'quiz_id',as:'quiz' });
      this.hasMany(models.lesson_access_conditions, { foreignKey: 'lesson_id',as:'access_conditions' });
    }
  }
  module_lessons.init({
    title: DataTypes.STRING,
    description: DataTypes.STRING,
    type: DataTypes.STRING,
    is_published: DataTypes.BOOLEAN,
    course_id: DataTypes.INTEGER,
    module_id: DataTypes.INTEGER,
    quiz_id: DataTypes.INTEGER,
    sort: DataTypes.INTEGER,
    metadata: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'module_lessons',
  });
  return module_lessons;
};