'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class courses extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.sections,{foreignKey:'section_id'})
      this.belongsTo(models.grade_levels,{foreignKey:'class_id'})
      this.belongsTo(models.Scheme,{foreignKey:'scheme_id'})
      this.belongsTo(models.subjects,{foreignKey:'subject_id'})
      this.belongsTo(models.markingPeriodType,{foreignKey:'term_type_id'})
      this.hasMany(models.student_course_progress,{foreignKey:'course_id'})
      this.hasMany(models.module_lessons,{foreignKey:'course_id'})
    }
  }
  courses.init({
    title: DataTypes.STRING,
    code: DataTypes.STRING,
    description: DataTypes.STRING,
    scheme_id: DataTypes.INTEGER,
    term_type_id: DataTypes.INTEGER,
    class_id: DataTypes.INTEGER,
    section_id: DataTypes.INTEGER,
    subject_id: DataTypes.INTEGER,
    created_by: DataTypes.INTEGER,
    school_id: DataTypes.INTEGER,
    is_published:DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'courses',
  });
  return courses;
};