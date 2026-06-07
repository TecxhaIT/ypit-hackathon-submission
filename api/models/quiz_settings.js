'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quiz_settings extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.quiz,{foreignKey:'quiz_id',type:DataTypes.STRING})
    }
  }
  quiz_settings.init({
    quiz_id: DataTypes.STRING,
    random_questions: DataTypes.BOOLEAN,
    random_answers: DataTypes.BOOLEAN,
    question_limit: DataTypes.INTEGER,
    duration: DataTypes.INTEGER,
    start_time:DataTypes.TIME,
    generate_report: DataTypes.BOOLEAN,
    allow_multiple_response:DataTypes.BOOLEAN,
    allow_supervision:DataTypes.BOOLEAN,
    percentage_pass:DataTypes.DECIMAL(11,2),
    extra_settings:DataTypes.JSON,
    due_date:DataTypes.DATE
  }, {
    sequelize,
    modelName: 'quiz_settings',
    tableName: 'quiz_settings'
  });
  return quiz_settings;
};