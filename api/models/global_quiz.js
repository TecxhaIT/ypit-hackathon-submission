'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class global_quiz extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.quiz,{foreignKey:'quiz_id',type:DataTypes.STRING,onDelete:"CASCADE"})
      this.belongsTo(models.users,{foreignKey:'author'})
      this.belongsTo(models.quiz_settings,{foreignKey:"quiz_id"})      
    }
  }
  global_quiz.init({
    name:DataTypes.STRING,
    description:DataTypes.TEXT,
    global_exam_id: DataTypes.INTEGER,
    quiz_id: DataTypes.STRING,
    author:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'global_quiz',
    tableName: 'global_quizzes'
  });
  return global_quiz;
};