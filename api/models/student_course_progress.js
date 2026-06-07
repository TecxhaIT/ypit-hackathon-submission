'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class student_course_progress extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.StudentRecords,{foreignKey:'student_id'})
      this.belongsTo(models.courses,{foreignKey:'course_id'})
      this.belongsTo(models.course_modules,{foreignKey:'module_id'})
      this.belongsTo(models.module_lessons,{foreignKey:'lesson_id'})
    }
  }
  student_course_progress.init({
    student_id: DataTypes.INTEGER,
    course_id: DataTypes.INTEGER,
    module_id: DataTypes.INTEGER,
    lesson_id: DataTypes.INTEGER,
    is_completed: DataTypes.BOOLEAN,
    completed_at: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'student_course_progress',
  });
  return student_course_progress;
};