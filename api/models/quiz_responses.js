'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quiz_responses extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.quiz,{foreignKey:'quiz_id',type:DataTypes.STRING})
      this.belongsTo(models.quiz_questions,{foreignKey:'question_id'})
    }
  }
  quiz_responses.init({
     // student_id is student userID
    quiz_id: DataTypes.STRING,
    student_id: DataTypes.INTEGER,
    question_id: DataTypes.INTEGER,
    answer: DataTypes.TEXT,
    feedback:DataTypes.JSON,
  }, {
    sequelize,
    modelName: 'quiz_responses',
    tableName: 'quiz_responses'

  });
  return quiz_responses;
};