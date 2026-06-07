'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quiz_response_type_mcq extends Model {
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
  quiz_response_type_mcq.init({
    question_id: DataTypes.INTEGER,
    quiz_id: DataTypes.STRING,
    question_text: DataTypes.TEXT,
    option_a: DataTypes.TEXT,
    option_b: DataTypes.TEXT,
    option_c: DataTypes.TEXT,
    option_d: DataTypes.TEXT,
    correct_option: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'quiz_response_type_mcq',
    tableName: 'quiz_response_type_mcqs'
  });
  return quiz_response_type_mcq;
};