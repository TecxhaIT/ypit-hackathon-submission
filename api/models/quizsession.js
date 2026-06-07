'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quizSession extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  quizSession.init({
    student_id: DataTypes.INTEGER,
    quiz_id: DataTypes.STRING,
    status: DataTypes.STRING, //started, in_progress, abandoned, submitted.
    attempt_count: DataTypes.INTEGER,
    first_start_time: DataTypes.DATE,
    latest_start_time: DataTypes.DATE,
    time_used: DataTypes.INTEGER,
    metadata: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'quizSession',
  });
  return quizSession;
};