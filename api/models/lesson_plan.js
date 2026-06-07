'use strict';
const {ALIASES,path:aliasedPath} = require('../utils/dbAliases')

const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class lesson_plan extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.subjects,{foreignKey:'subject_id',as:ALIASES.SUBJECT})
      this.belongsTo(models.schools,{foreignKey:'school_id'})
      this.belongsTo(models.grade_levels,{foreignKey:'my_class_id',as:ALIASES.CLASS})
      this.belongsTo(models.markingPeriodType,{foreignKey:'term_type_id'})
      this.belongsTo(models.schemeContent,{foreignKey:'scheme_content_id'})
      this.belongsTo(models.users,{foreignKey:'added_by',as:ALIASES.USER})
      this.belongsTo(models.classTemplate,{foreignKey:'class_template_id',as:ALIASES.CLASSTEMPLATE})
      this.belongsTo(models.resource,{foreignKey:'resource_id'}),
      this.hasMany(models.lesson_plan_review,{foreignKey:'lesson_id'})
    }
  }
  lesson_plan.init({
    lesson_id:DataTypes.UUID,
    school_id: DataTypes.INTEGER,
    term_type_id:DataTypes.INTEGER,
    subject_id: DataTypes.INTEGER,
    my_class_id:DataTypes.INTEGER,
    scheme_content_id:DataTypes.INTEGER,
    scheme_id:DataTypes.INTEGER,
    topic:DataTypes.STRING,
    duration: DataTypes.INTEGER,
    week_id: DataTypes.INTEGER,
    periods: DataTypes.JSON,
    learning_objective: DataTypes.JSON,
    keywords: DataTypes.STRING,
    entry_behaviour:DataTypes.TEXT,
    learning_activities: DataTypes.JSON,
    content: DataTypes.TEXT,
    resources: DataTypes.JSON,
    evaluation: DataTypes.JSON,
    assignment: DataTypes.TEXT,
    added_by:DataTypes.INTEGER,
    school_type_id:DataTypes.INTEGER,
    country_name:DataTypes.STRING,
    class_template_id:DataTypes.INTEGER,
    resource_id:DataTypes.INTEGER,
    status:DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'lesson_plan',
    tableName: 'lesson_plans'
  });
  return lesson_plan;
};